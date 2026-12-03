import { validateAnyFields } from "@/lib/validation";
import {
  deactivateDesignationRecord,
  deactivatEmployeeRecord,
  getDesignationsList,
  getDesignationsListDropdown,
  getEmployeeList,
  inserDesignation,
  insertEmployee,
  updateDesignationRecord,
} from "./repository";
import pool from "@/lib/db";

export const loadDesignationsList = async () => {
  try {
    const { designationsList } = await getDesignationsList();

    return designationsList;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const loadDesignationsListDropdown = async () => {
  try {
    const { designationsListDropdown } = await getDesignationsListDropdown();

    return designationsListDropdown;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const createDesignation = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { designation } = body;

    validateAnyFields({ designation }, ["designation"]);

    await connection.beginTransaction();

    const { designationId } = await inserDesignation(
      {
        designation,
      },
      connection,
    );

    await connection.commit();

    return {
      success: true,
      designationId,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const updateDesignation = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { id, designation } = body;

    validateAnyFields({ id, designation }, ["id", "designation"]);

    await connection.beginTransaction();

    const { designationId } = await updateDesignationRecord(
      {
        id,
        designation,
      },
      connection,
    );

    await connection.commit();

    return {
      success: true,
      designationId,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const deactivateDesignation = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { id } = body;

    validateAnyFields({ id }, ["id"]);

    await connection.beginTransaction();

    const { designationId } = await deactivateDesignationRecord(
      {
        id,
      },
      connection,
    );

    await connection.commit();

    return {
      success: true,
      designationId,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const loadEmployeeList = async () => {
  try {
    const { employeeList } = await getEmployeeList();

    return employeeList;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const createEmployee = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { employeeData } = body;

    console.log(employeeData);

    validateAnyFields(employeeData, [
      "firstName",
      "lastName",
      "designationId",
      "phone",
      "joinedDate",
      "createdBy",
    ]);

    await connection.beginTransaction();

    const { employeeId } = await insertEmployee(
      {
        firstName: employeeData.firstName,
        lastName: employeeData.lastName,
        designationId: employeeData.designationId,
        phone: employeeData.phone,
        phoneAlt: employeeData.phoneAlt || null,
        email: employeeData.email || null,
        address: employeeData.address || null,
        joinedDate: employeeData.joinedDate,
        createdBy: employeeData.createdBy,
      },
      connection,
    );

    await connection.commit();

    return {
      success: true,
      employeeId,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const deactivateEmployee = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { id } = body;

    validateAnyFields({ id }, ["id"]);

    await connection.beginTransaction();

    const { employeeId } = await deactivatEmployeeRecord(
      {
        id,
      },
      connection,
    );

    await connection.commit();

    return {
      success: true,
      employeeId,
    };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};
