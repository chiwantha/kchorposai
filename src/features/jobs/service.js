import pool from "@/lib/db";
import { validateJobItems } from "./validation";
import { sendSms } from "../sms/service";
import { jobTemplates } from "./constant";
import { getCustomer, insertCustomer } from "../customer/repository";
import {
  deleteJobItems,
  getJobDetails,
  getJobHeader,
  getJobItems,
  getJobList,
  getRptJobList,
  insertJobDetails,
  insertJobHeader,
  insertJobItem,
  updateJobDetails,
  updateJobHeaderState,
  updateJobTotals,
} from "./repository";
import { getPayments, insertPayment } from "../payments/repository";
import { resolveSaleItem, consumeSaleItem, reverseSaleStock } from "../inventory/stock/bom";
import { releaseSerials, updateSerial } from "../inventory/serial/repository";
import { validateAnyFields } from "@/lib/validation";
import { AppError } from "@/lib/error-handling";
import { PAYMENT_STATUS, PAYMENT_TYPE } from "../payments/constant";

export const loadJobList = async () => {
  try {
    const { jobList } = await getJobList();

    return jobList;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const loadRptJobList = async (body) => {
  try {
    const { RptJobList } = await getRptJobList(body);

    return RptJobList;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const loadJob = async (body) => {
  try {
    const { jobId } = body;

    // Load Job Header
    const { jobHeader } = await getJobHeader({
      jobId,
    });
    const { customer } = await getCustomer({
      customerId: jobHeader.customer_id,
    });
    const { jobDetails } = await getJobDetails({
      jobId,
    });
    const { jobItems } = await getJobItems({
      jobId,
    });
    const { payments: jobPayments } = await getPayments({
      reference: `JOB`,
      referenceId: jobId,
    });

    let payments = [...(jobPayments ?? [])];

    if (jobHeader?.invoice_id) {
      const { payments: invoicePayments } = await getPayments({
        reference: `INV`,
        referenceId: jobHeader.invoice_id,
      });

      payments = [...payments, ...(invoicePayments ?? [])];
    }

    return {
      jobHeader,
      customer,
      jobDetails,
      jobItems,
      payments,
    };
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const createJob = async (body) => {
  //here
  const connection = await pool.getConnection();
  try {
    const { customer, header, payment, details, items: jobItems = [] } = body;

    if (jobItems.length > 0) {
      validateJobItems(jobItems);
    }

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
    const { headerId } = await insertJobHeader(
      {
        jobNo: header.jobNo,
        customerId: customerIdUse,
        warranty: header.warranty,
        grossTotal: header.grossTotal,
        discount: header.discount,
        netTotal: header.netTotal,
        paymentState:
          Number(payment.advance) > 0
            ? (advanceAmount===Number(header.netTotal) ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.PARTIAL)
            : PAYMENT_STATUS.UNPAID,
      },
      connection,
    );

    // INSERT ADVANCE PAYMENT
    if (Number(payment.advance) !== 0 && payment.advance) {
      await insertPayment(
        {
          reference: "JOB",
          referenceId: headerId,
          type: PAYMENT_TYPE.IN,
          paymentMethod: "CASH",
          amount: payment.advance,
          note: `Advance Payment For ${header.jobNo}`,
        },
        connection,
      );
    }

    // INSERT DETAILS
    await insertJobDetails(
      {
        headerId,
        invHeaderId: details.invHeaderId || null,
        invDetailsId: details.invDetailsId || null,
        itemId: details.itemId || null,
        categoryId: details.categoryId || null,
        brandId: details.brandId || null,
        model: details.model || null,
        serialNo: details.serialNo || null,
        username: details.username || null,
        password: details.password || null,
        accessories: details.accessories || null,
        problem: details.problem,
      },
      connection,
    );

    // HANDLE JOB ITEMS
    if (jobItems.length > 0) {
      for (const item of jobItems) {
          const resolved = await resolveSaleItem(item, connection);
        // INSERT JOB ITEMS
        await insertJobItem(
          {
            headerId,
            itemId: item.itemId,
            billing: item.billing,
            unitCost: resolved.cost,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          },
          connection,
        );

        // UPDATE STOCK
        await consumeSaleItem(resolved, "JOB", headerId, connection);

        // HANDLE SERIAL
        if (resolved?.serial) {
          if (!Array.isArray(item.serials) || item.serials.length !== Number(item.quantity) || new Set(item.serials).size !== item.serials.length) throw new AppError("Invalid serial selection", 400);
          const serials = item.serials;
          for (const serial of serials) {
            await updateSerial(
              {
                type: 0,
                reference: "JOB",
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

    const result = await sendSms(
      customer.phone,
      jobTemplates.CREATE({
        jobNo: header.jobNo,
        customerName: `${customer.firstName} ${customer.lastName}`,
      }),
    );
    if (!result.success) {
      console.log(result.message);
    }

    return {
      success: true,
      jobId: headerId,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const updateJob = async (body) => {
  const connection = await pool.getConnection();
  // console.log(body);
  try {
    const { target, header, details, items: jobItems = [] } = body;

    validateAnyFields(header, [`jobId`]);
    validateAnyFields(target, [`section`]);

    await connection.beginTransaction();
    const [[current]] = await connection.execute("SELECT state, invoice_id FROM job_header WHERE id=? FOR UPDATE", [header.jobId]);
    if (!current || current.invoice_id || Number(current.state) === 4) throw new AppError("Job is closed", 409);

    if (target.section == "HEADER") {
      validateAnyFields(details, [`problem`]);
      await updateJobDetails(
        {
          jobId: header.jobId,
          username: details.username,
          password: details.password,
          accessories: details.accessories,
          problem: details.problem,
        },
        connection,
      );
    } else if (target.section === "ITEMS") {
      await removeJobItemsAndReverseStock(header.jobId, connection);

      if (jobItems.length > 0) {
        validateJobItems(jobItems);

        for (const item of jobItems) {
          const resolved = await resolveSaleItem(item, connection);
          // INSERT JOB ITEMS
          await insertJobItem(
            {
              headerId: header.jobId,
              itemId: item.itemId,
              billing: item.billing,
              unitCost: resolved.cost,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              lineTotal: item.lineTotal,
            },
            connection,
          );

          // UPDATE STOCK
          await consumeSaleItem(resolved, "JOB", header.jobId, connection);

          // HANDLE SERIAL
          if (resolved?.serial) {
          if (!Array.isArray(item.serials) || item.serials.length !== Number(item.quantity) || new Set(item.serials).size !== item.serials.length) throw new AppError("Invalid serial selection", 400);
            for (const serial of item.serials) {
              await updateSerial(
                {
                  type: 0,
                  reference: "JOB",
                  referenceId: header.jobId,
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

      validateAnyFields(header, ["grossTotal", "discount", "netTotal"]);

      await updateJobTotals(
        {
          jobId: header.jobId,
          grossTotal: header.grossTotal,
          discount: header.discount,
          netTotal: header.netTotal,
        },
        connection,
      );
    }

    await connection.commit();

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

export const updateJobState = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { customer, header, state, jobId } = body;

    validateAnyFields({ jobId }, ["jobId"]);
    validateAnyFields(customer, ["firstName", "lastName", "fullName", "phone"]);
    validateAnyFields(header, ["jobNo"]);
    validateAnyFields(state, ["state", "action"]);

    let start = false;
    let restart = false;
    let finish = false;
    let cancel = false;

    if (state.action == "Finish") {
      finish = true;
    } else if (state.action == "Start") {
      start = true;
    } else if (state.action == "Restart") {
      restart = true;
    } else if (state.action == "Cancel") {
      cancel = true;
    } else {
      throw new AppError(`Invalid Action !`, 400);
    }

    await connection.beginTransaction();
    const [[current]] = await connection.execute("SELECT state, invoice_id FROM job_header WHERE id=? FOR UPDATE", [jobId]);
    if (!current || current.invoice_id || Number(current.state) === 4) throw new AppError("Document is closed", 409);

    await updateJobHeaderState(
      {
        jobId,
        state: state.state,
        start,
        restart,
        finish,
      },
      connection,
    );

    if (cancel) {
      await removeJobItemsAndReverseStock(jobId, connection);
    }

    await connection.commit();

    // SMS Send
    if (start) {
      await sendSms(
        customer.phone,
        jobTemplates.STARTED({
          customerName: customer.fullName,
          jobNo: header.jobNo,
        }),
      );
    } else if (restart) {
      await sendSms(
        customer.phone,
        jobTemplates.RESTARTED({
          customerName: customer.fullName,
          jobNo: header.jobNo,
        }),
      );
    } else if (finish) {
      await sendSms(
        customer.phone,
        jobTemplates.FINISHED({
          customerName: customer.fullName,
          jobNo: header.jobNo,
          netTotal: header.netTotal,
        }),
      );
    } else if (cancel) {
      await sendSms(
        customer.phone,
        jobTemplates.CANCELLED({
          customerName: customer.fullName,
          jobNo: header.jobNo,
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

const removeJobItemsAndReverseStock = async (jobId, connection) => {
  validateAnyFields({ jobId }, ["jobId"]);

  const { jobItems } = await getJobItems({ jobId }, connection);

  if (jobItems.length > 0) {
    // console.log(jobItems);
    // validateJobItems(jobItems);

    await reverseSaleStock("JOB", jobId, connection);

    await deleteJobItems({ jobId }, connection);

    await releaseSerials({ reference: "JOB", referenceId: jobId }, connection);
  }
};
