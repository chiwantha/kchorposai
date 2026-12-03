import { AppError } from "@/lib/error-handling";

export function validateOrdItems(ord_items) {
  if (!Array.isArray(ord_items) || ord_items.length === 0) {
    throw new AppError(`No Order items found!`, 404);
  }

  for (const product of ord_items) {
    if (!product.itemId) {
      throw new AppError(`Invalid item id!`, 400);
    }

    if (product.cost == null) {
      throw new AppError(`Invalid Unit Cost for item ${product.itemId}`, 400);
    }

    if (!product.selling) {
      throw new AppError(`Invalid Unit Price for item ${product.itemId}`, 400);
    }

    if (!product.quantity || product.quantity <= 0) {
      throw new AppError(`Invalid Quantity for item ${product.itemId}`, 400);
    }

    if (product.warrantyId && product.warrantyId !== 1) {
      if (!product.warrantyName) {
        throw new AppError(
          `Invalid Warranty Name for item ${product.itemId}`,
          400,
        );
      }

      if (!product.warrantyEndDate) {
        throw new AppError(
          `Invalid warranty end date for item ${product.itemId}`,
          400,
        );
      }
    }

    if (product.serial === 1) {
      if (!Array.isArray(product.serials) || product.serials.length === 0) {
        throw new AppError(`Serials missing for item ${product.itemName}`, 404);
      }

      if (product.serials.length !== product.quantity) {
        throw new AppError(
          `Serial count mismatch for item ${product.itemName}`,
          400,
        );
      }

      for (const serial of product.serials) {
        if (!serial || serial.trim() === "") {
          throw new AppError(
            `Empty Serial Found for item ${product.itemName}`,
            404,
          );
        }
      }
    }
  }

  return { success: true };
}
