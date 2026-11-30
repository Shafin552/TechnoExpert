import 'dotenv/config';
import oracledb from 'oracledb';
import argon2 from 'argon2';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';

const rl=createInterface({input:stdin,output:stdout});
const email=(await rl.question('Administrator email: ')).trim().toLowerCase();
const displayName=(await rl.question('Administrator name: ')).trim();
const password=await rl.question('Administrator password (12+ chars): ');
rl.close();
if(!/^\S+@\S+\.\S+$/.test(email)||password.length<12)throw new Error('Enter a valid email and a password of at least 12 characters.');
const conn=await oracledb.getConnection({user:process.env.ORACLE_USER,password:process.env.ORACLE_PASSWORD,connectString:process.env.ORACLE_CONNECT_STRING});
try{
  const hash=await argon2.hash(password,{type:argon2.argon2id,memoryCost:19456,timeCost:2,parallelism:1});
  const existing=await conn.execute('SELECT ID FROM TE_ADMIN_USERS WHERE LOWER(EMAIL)=:email',{email},{outFormat:oracledb.OUT_FORMAT_OBJECT});
  if(existing.rows.length)throw new Error('That administrator already exists.');
  const user=await conn.execute('INSERT INTO TE_ADMIN_USERS(EMAIL,PASSWORD_HASH,DISPLAY_NAME,STATUS) VALUES(:email,:hash,:displayName,\'active\') RETURNING ID INTO :id',{email,hash,displayName,id:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{autoCommit:false});
  const userId=user.outBinds.id[0];
  let role=await conn.execute("SELECT ID FROM TE_ROLES WHERE ROLE_KEY='admin'",{},{outFormat:oracledb.OUT_FORMAT_OBJECT});
  if(!role.rows.length){const out=await conn.execute("INSERT INTO TE_ROLES(ROLE_KEY,NAME) VALUES('admin','Administrator') RETURNING ID INTO :id",{id:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}});role={rows:[{ID:out.outBinds.id[0]}]};}
  await conn.execute('INSERT INTO TE_USER_ROLES(USER_ID,ROLE_ID) VALUES(:userId,:roleId)',{userId,roleId:role.rows[0].ID});
  await conn.commit();console.log(`Created administrator ${email}.`);
}catch(error){await conn.rollback();throw error;}finally{await conn.close();}
