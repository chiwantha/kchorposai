import { AppError } from "@/lib/error-handling";
import { validateFields } from "@/lib/validation";

export const validatePhoneNumber = (phone) => {
  if (!phone) {
    throw new AppError("Phone number is required !", 400);
  }

  // Must start with 07 and contain exactly 10 digits
  const phoneRegex = /^07\d{8}$/;

  if (!phoneRegex.test(phone)) {
    throw new AppError(
      "Invalid phone number. It must start with '07' and contain exactly 10 digits.",
      400,
    );
  }
};

export const validateCustomer = (customerData) => {
  if (customerData.customerState == 0) {
    const validation = validateFields(customerData, ["customerId"]);

    if (!validation.isValid) {
      return {
        isValid: false,
        error: "Please Select a Customer !",
      };
    }
  } else {
    const validation = validateFields(customerData, [
      "firstName",
      "lastName",
      "phone",
    ]);

    if (!validation.isValid) {
      return {
        isValid: false,
        error: "Please Enter Customer Details !",
      };
    }
  }

  return {
    isValid: true,
    error: null,
  };
};
