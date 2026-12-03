import pool from "@/lib/db";
import { validateAnyFields } from "@/lib/validation";
import {
  getAuthTokenDelivery,
  insertDeliveryDataViaApi,
} from "../courier/repository";
import { generateTrackingNo } from "./utils";
import { getWaybillCompany } from "@/constant/Company";
import { getCompanySettings } from "@/features/settings/repository";
import { deleteDeliveryRecord, insertDelivery } from "./repository";
import { AppError } from "@/lib/error-handling";

export const createDelivery = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { customerData, orderData, sysUserData } = body;
    const CompanyData = getWaybillCompany(await getCompanySettings(connection));

    validateAnyFields(customerData, [
      "customerId",
      "firstName",
      "lastName",
      "phone",
      "province",
      "city",
      "address",
    ]);

    validateAnyFields(orderData, [
      `ordId`,
      `paymentState`,
      `freeDelivery`,
      `ordNo`,
      `netTotal`,
    ]);

    validateAnyFields(orderData, [
      `totalWeight`,
      `courierId`,
      `courierFirstKg`,
      `courierExtraKg`,
      `deliveryCharges`,
      `cod`,
    ]);

    const trcNo = generateTrackingNo(process.env.TRACKING_NO_4_START || "MMMM");

    await connection.beginTransaction();

    const { token } = await getAuthTokenDelivery(
      {
        userName: process.env.DOMEX_USERNAME,
        passWord: process.env.DOMEX_PASSWORD,
      },
      false,
    );

    const { deliveryId } = await insertDelivery(
      {
        reference: "ORD",
        referenceId: orderData.ordId,
        customerId: customerData.customerId,
        customerName: `${customerData.firstName} ${customerData.lastName}`,
        phone: customerData.phone,
        address: customerData.address,
        city: customerData.city,
        province: customerData.province,
        cod: orderData.cod,
        courierId: orderData.courierId,
        trackingNo: trcNo,
        weight: orderData.totalWeight,
        deliveryCharges: orderData.deliveryCharges,
      },
      connection,
    );

    const { trackingNo } = await insertDeliveryDataViaApi(
      {
        token: token || false,
        trackingNo: trcNo,
        refNo: orderData.ordNo,
        isPaid: orderData.cod ? "No" : "Yes",
        paymentMethod: orderData.cod ? "Cash" : null,
        exchange: "No",
        beforeDelivered: null,
        itemType: "PSL",
        senderName: CompanyData.name,
        senderAddress: CompanyData.address,
        senderContactNo: CompanyData.contact1,
        receiverName: `${customerData.firstName} ${customerData.lastName}`,
        receiverAddress: customerData.address,
        receiverCity: customerData.city,
        receiverContactNo1: customerData.phone,
        receiverContactNo2: null,
        packageDesc: `A Package From ${CompanyData.name}`,
        weight: Number(orderData.totalWeight).toFixed(2),
        remark: null,
        createdUser: process.env.DOMEX_USERNAME,
        keyValue: null,
        totalCharges: orderData.cod
          ? Number(orderData.balance) + Number(orderData.deliveryCharges)
          : 0,
        noOfPcs: orderData.rows.length,
      },
      false,
    );

    await connection.commit();

    return {
      success: true,
      deliveryId,
      trackingNo,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const deleteDelivery = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { deliveryData } = body;

    if (!deliveryData || !deliveryData.trackingNo) {
      throw new AppError("Tracking No Not Found !", 404);
    }

    await connection.beginTransaction();

    const { trackingNo } = await deleteDeliveryRecord(
      {
        trackingNo: deliveryData.trackingNo,
      },
      connection,
    );

    await connection.commit();

    return {
      success: true,
      trackingNo,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};
