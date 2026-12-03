import pool from "@/lib/db";
import { validateOrdItems } from "./validation";
import { getCustomer, insertCustomer } from "../customer/repository";
import {
  deleteOrderItems,
  getOrderHeader,
  getOrderItems,
  getOrderList,
  getOrderListDropdown,
  insertOrderHeader,
  insertOrderItem,
  updateOrderHeaderState,
} from "./repository";
import { generateDocNo } from "@/lib/utils";
import { getPayments, insertPayment } from "../payments/repository";
import { resolveSaleItem, consumeSaleItem, reverseSaleStock } from "../inventory/stock/bom";
import { releaseSerials, updateSerial } from "../inventory/serial/repository";
import { orderTemplates } from "./constant";
import { sendSms } from "../sms/service";
import { getDelivery } from "../delivery/repository";
import { validateAnyFields } from "@/lib/validation";
import { AppError } from "@/lib/error-handling";
import {
  PAYMENT_STATUS,
  PAYMENT_TYPE,
  paymentsSmsTemplate,
} from "../payments/constant";

export const loadOrderList = async () => {
  try {
    const { orderList } = await getOrderList();

    return orderList;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const loadOrderListDrowdown = async () => {
  try {
    const { orderListDropdown } = await getOrderListDropdown();

    return orderListDropdown;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const loadOrder = async (body) => {
  try {
    const { ordId } = body;

    // Load Order Header
    const { ordHeader } = await getOrderHeader({
      ordId,
    });
    const { customer } = await getCustomer({
      customerId: ordHeader.customer_id,
    });
    const { ordItems } = await getOrderItems({
      ordId,
    });
    const { delivery } = await getDelivery({
      reference: `ORD`,
      referenceId: ordId,
    });
    const { payments: orderPayments } = await getPayments({
      reference: `ORD`,
      referenceId: ordId,
    });

    let payments = [...(orderPayments ?? [])];

    if (ordHeader?.invoice_id) {
      const { payments: invoicePayments } = await getPayments({
        reference: `INV`,
        referenceId: ordHeader.invoice_id,
      });

      payments = [...payments, ...(invoicePayments ?? [])];
    }

    // console.log(payments);

    return {
      ordHeader,
      customer,
      ordDelivery: delivery,
      ordItems,
      payments,
    };
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const createOrder = async (body) => {
  const connection = await pool.getConnection();
  try {
    const orderNo = generateDocNo("ORD");

    const { customer, header, payment, details, items: orderItems = [] } = body;

    validateOrdItems(orderItems);

    const advanceAmount = Number(payment.advance || 0);
    if (!Number.isFinite(advanceAmount) || advanceAmount < 0 || !Number.isFinite(Number(header.netTotal)) || Number(header.netTotal)<0 || advanceAmount>Number(header.netTotal)) throw new AppError("Invalid advance payment",400);
    await connection.beginTransaction();

    // HANDLE CUSTOMER
    let customerIdUse;
    if (customer.customerState == `1`) {
      const { customerId } = await insertCustomer(
        {
          firstName: customer.firstName,
          lastName: customer.lastName,
          phone: customer.phone,
          phoneAlt: customer.phoneAlt,
          email: customer.email,
          city: customer.city,
          province: customer.province,
          address: customer.address,
        },
        connection,
      );
      customerIdUse = customerId;
    } else {
      customerIdUse = customer.customerId;
    }

    // INSERT HEADER
    const { headerId } = await insertOrderHeader(
      {
        ordNo: orderNo,
        customerId: customerIdUse,
        type: header.type,
        delivery: header.delivery,
        freeDelivery: header.freeDelivery,
        grossTotal: header.grossTotal,
        discount: header.discount,
        netTotal: header.netTotal,
        paymentState: advanceAmount > 0
          ? (advanceAmount===Number(header.netTotal) ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.PARTIAL)
          : PAYMENT_STATUS.UNPAID,
        note: details.note,
        userId: header.userId,
      },
      connection,
    );

    // INSERT ADVANCE PAYMENT
    if (Number(payment.advance) !== 0 && payment.advance) {
      await insertPayment(
        {
          reference: "ORD",
          referenceId: headerId,
          type: PAYMENT_TYPE.IN,
          paymentMethod: payment.paymentMethod,
          amount: payment.advance,
          note: `Advance Payment For ${orderNo}`,
        },
        connection,
      );
    }

    // HANDLE ORDER ITEMS
    if (orderItems.length > 0) {
      for (const item of orderItems) {
          const resolved = await resolveSaleItem(item, connection);
        // INSERT JOB ITEMS
        await insertOrderItem(
          {
            headerId,
            itemId: item.itemId,
            unitWeight: item.itemWeight,
            unitCost: resolved.cost,
            unitSelling: item.selling,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
            warrantyId: item.warrantyId,
            warrantyName: item.warrantyName,
            warrantyEndDate: item.warrantyEndDate,
            note: item.note || null,
          },
          connection,
        );

        // UPDATE STOCK
        await consumeSaleItem(resolved, "ORD", headerId, connection);

        // HANDLE SERIAL
        if (resolved?.serial) {
          if (!Array.isArray(item.serials) || item.serials.length !== Number(item.quantity) || new Set(item.serials).size !== item.serials.length) throw new AppError("Invalid serial selection", 400);
          const serials = item.serials;
          for (const serial of serials) {
            await updateSerial(
              {
                type: 0,
                reference: "ORD",
                referenceId: headerId,
                serialNo: serial,
                  itemId: item.itemId,
              },
              connection,
            );
          }
        }

        // LOG STOCK MOVEMENTS

      }
    }

    await connection.commit();

    await sendSms(
      customer.phone,
      orderTemplates.CREATE({
        ordNo: orderNo,
        customerName: `${customer.firstName} ${customer.lastName}`,
      }),
    );

    if (Number(payment.advance) !== 0 && payment.advance) {
      await sendSms(
        customer.phone,
        paymentsSmsTemplate.ADVANCE({
          doc: "Order",
          docNo: orderNo,
          amount: payment.advance,
          customerName: `${customer.firstName} ${customer.lastName}`,
        }),
      );
    }

    return {
      success: true,
      ordId: headerId,
      ordNo: orderNo,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const updateOrderState = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { customer, header, state, ordId } = body;

    validateAnyFields({ ordId }, ["ordId"]);
    validateAnyFields(customer, ["firstName", "lastName", "fullName", "phone"]);
    validateAnyFields(header, ["ordNo"]);
    validateAnyFields(state, ["state", "action"]);

    let start = false;
    let restart = false;
    let finish = false;
    let complete = false;
    let cancel = false;

    if (state.action == "Finish") {
      finish = true;
    } else if (state.action == "Start") {
      start = true;
    } else if (state.action == "Restart") {
      restart = true;
    } else if (state.action == "Complete") {
      complete = true;
    } else if (state.action == "Cancel") {
      cancel = true;
    } else {
      throw new AppError(`Invalid Action !`, 400);
    }

    await connection.beginTransaction();
    const [[current]] = await connection.execute("SELECT state, invoice_id FROM ord_header WHERE id=? FOR UPDATE", [ordId]);
    if (!current || Number(current.state) === 4 || Number(current.state) === 3 || (current.invoice_id && !complete) || (complete && !current.invoice_id)) throw new AppError("Document is closed or cannot be completed", 409);

    await updateOrderHeaderState(
      {
        ordId,
        state: state.state,
        start,
        restart,
        finish,
        complete,
      },
      connection,
    );

    if (cancel) {
      await removeOrderItemsAndReverseStock(ordId, connection);
    }

    await connection.commit();

    // SMS Send
    if (start) {
      await sendSms(
        customer.phone,
        orderTemplates.STARTED({
          customerName: customer.fullName,
          ordNo: header.ordNo,
        }),
      );
    } else if (restart) {
      await sendSms(
        customer.phone,
        orderTemplates.RESTARTED({
          customerName: customer.fullName,
          ordNo: header.ordNo,
        }),
      );
    } else if (finish) {
      await sendSms(
        customer.phone,
        orderTemplates.FINISHED({
          customerName: customer.fullName,
          ordNo: header.ordNo,
          netTotal: header.netTotal,
        }),
      );
    } else if (cancel) {
      await sendSms(
        customer.phone,
        orderTemplates.CANCELLED({
          customerName: customer.fullName,
          ordNo: header.ordNo,
          reason: state.reason,
        }),
      );
    }

    return {
      success: true,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

const removeOrderItemsAndReverseStock = async (ordId, connection) => {
  validateAnyFields({ ordId }, ["ordId"]);

  const { ordItems } = await getOrderItems({ ordId }, connection);

  if (ordItems.length > 0) {
    // console.log(jobItems);
    // validateJobItems(jobItems);

    await reverseSaleStock("ORD", ordId, connection);

    await deleteOrderItems({ ordId }, connection);

    await releaseSerials({ reference: "ORD", referenceId: ordId }, connection);
  }
};
