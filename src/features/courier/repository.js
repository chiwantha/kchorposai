import pool from "@/lib/db";

export const getAuthTokenDelivery = async (data, db = pool) => {
  const { userName, passWord } = data;

  const res = await fetch(
    `https://www.connectmesecurego.com/api/Token/access-token-v-4-1`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.DOMEX_API_KEY,
      },
      body: JSON.stringify({
        userName: userName,
        password: passWord,
      }),
    },
  );

  if (!res.ok) {
    console.log(res);
    throw new Error(`Token Authetication Failed !`);
  }

  const tk = await res.json();

  return {
    token: tk.token,
  };
};

export const insertDeliveryDataViaApi = async (data, db = pool) => {
  const {
    token,
    trackingNo,
    refNo,
    paymentMethod,
    exchange,
    isPaid,
    beforeDelivered,
    itemType,
    senderName,
    senderAddress,
    senderContactNo,
    receiverName,
    receiverAddress,
    receiverCity,
    receiverContactNo1,
    receiverContactNo2,
    packageDesc,
    weight,
    remark,
    createdUser,
    keyValue,
    totalCharges,
    noOfPcs,
  } = data;

  const res = await fetch(
    "https://www.connectmesecurego.com/api/CustomerInwards/setCustomerDataEntry",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.DOMEX_API_KEY,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        trackingNo,
        refNo,
        paymentMethod,
        exchange,
        isPaid,
        beforeDelivered,
        itemType,
        senderName,
        senderAddress,
        senderContactNo,
        receiverName,
        receiverAddress,
        receiverCity,
        receiverContactNo1,
        receiverContactNo2,
        packageDesc: packageDesc || "Fragile",
        weight,
        remark,
        createdUser,
        keyValue,
        totalCharges,
        noOfPcs,
      }),
    },
  );

  if (!res.ok) {
    console.log(res);
    throw new Error(`Create Domex Parcel Failed !`);
  }

  return {
    trackingNo,
  };
};
