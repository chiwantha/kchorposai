import pool from "@/lib/db";

export const getDesignationsListDropdown = async (data, db = pool) => {
  const sql = `SELECT id AS value, designation AS label FROM emp_designation WHERE state=1`;

  const [result] = await db.execute(sql);

  if (!result || result.length == 0) {
    return {
      designationsListDropdown: [],
    };
  }

  return {
    designationsListDropdown: result,
  };
};

export const getDesignationsList = async (data, db = pool) => {
  const sql = `SELECT id, designation, created_at AS date FROM emp_designation WHERE state=1`;

  const [result] = await db.execute(sql);

  if (!result || result.length == 0) {
    return {
      designationsList: [],
    };
  }

  return {
    designationsList: result,
  };
};

export const getEmployeeList = async (data, db = pool) => {
  const sql = `SELECT 
  em.*,
  CONCAT(em.first_name, " ", em.last_name) AS name,
   CASE
        WHEN em.state = 1 THEN 'ACTIVE'
        ELSE 'INACTIVE'
      END AS status,
  ed.designation,
  eu.username,
  creator.username AS created_by
  FROM emp_master em
  INNER JOIN emp_designation ed ON ed.id = em.designation_id
  LEFT JOIN emp_users creator ON creator.emp_id = em.created_by
  LEFT JOIN emp_users eu ON eu.emp_id = em.id
  ORDER BY em.state DESC`;

  const [result] = await db.execute(sql);

  if (!result || result.length == 0) {
    return {
      employeeList: [],
    };
  }

  return {
    employeeList: result,
  };
};

export const inserDesignation = async (data, db = pool) => {
  const { designation } = data;

  const sql = "INSERT INTO emp_designation (designation) VALUES (?)";

  const [result] = await db.execute(sql, [designation]);

  if (!result.insertId) {
    throw new Error("Failed to insert Designation !");
  }

  return {
    designationId: result.insertId,
  };
};

export const updateDesignationRecord = async (data, db = pool) => {
  const { id, designation } = data;

  const sql = "UPDATE emp_designation SET designation=? WHERE id=?";

  const [result] = await db.execute(sql, [designation, id]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Update Designation !`);
  }

  return {
    designationId: id,
  };
};

export const deactivateDesignationRecord = async (data, db = pool) => {
  const { id } = data;

  const sql = "UPDATE emp_designation SET state=0 WHERE id=?";

  const [result] = await db.execute(sql, [id]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Delete Designation !`);
  }

  return {
    designationId: id,
  };
};

export const insertEmployee = async (data, db = pool) => {
  const {
    firstName,
    lastName,
    designationId,
    phone,
    phoneAlt,
    email,
    address,
    joinedDate,
    createdBy,
  } = data;

  const sql = `INSERT INTO emp_master (first_name, last_name, designation_id, phone, phone_alt, email, address, joined_date, created_by)
    VALUES (?,?,?,?,?,?,?,?,?)`;

  const [result] = await db.execute(sql, [
    firstName,
    lastName,
    designationId,
    phone,
    phoneAlt,
    email,
    address,
    joinedDate,
    createdBy,
  ]);

  if (!result.insertId) {
    throw new Error("Failed to insert Employee !");
  }

  return {
    employeeId: result.insertId,
  };
};

export const updateEmployeeRecord = async (data, db = pool) => {
  const {
    id,
    firstName,
    lastName,
    designationId,
    phone,
    phoneAlt,
    email,
    address,
  } = data;

  const sql =
    "UPDATE emp_master SET first_name=?, last_name=?, designation_id=?, phone=?, phone_alt=?, email=?, address=? WHERE id=?";

  const [result] = await db.execute(sql, [
    firstName,
    lastName,
    designationId,
    phone,
    phoneAlt,
    email,
    address,
    id,
  ]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Update Employee !`);
  }

  return {
    employeeId: id,
  };
};

export const deactivatEmployeeRecord = async (data, db = pool) => {
  const { id } = data;

  const sql = "UPDATE emp_master SET state=0 WHERE id=?";

  const [result] = await db.execute(sql, [id]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Deactivate Employee !`);
  }

  return {
    employeeId: id,
  };
};
