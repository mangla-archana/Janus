import sql from "mssql";
import { getPool } from "../db/pool";

export async function GetUserInfo(uid: string) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("UID", sql.Char, uid)
    .query(
      `SELECT uid, 
          name, 
          initials, 
          email, 
          role,
          isActive,
          createDate,
          passwordSetDate,
          passwordExpired,
          comments,
          department,
          jobTitle,
          picture,
          address1,
          address2,
          city,
          state,
          phoneType,
          phone,
          phone2Type,
          phone2,
          shareable,
          zip,
          outOfOffice,
          outStartDate,
          outEndDate,
          vendorid from sysuser where sysuser.uid = @UID`
    );

  return result.recordset[0];
}
