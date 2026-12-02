import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger=new Logger(ApiExceptionFilter.name);
  catch(error:unknown,host:ArgumentsHost){
    const ctx=host.switchToHttp(),req=ctx.getRequest<Request>(),res=ctx.getResponse<Response>(),requestId=randomUUID();
    const oracleCode=String((error as any)?.code||(error as any)?.errorNum||'');
    const oracleMessages:Record<string,string>={'ORA-00001':'A value in this form is already used by another record (for example the URL slug, email, or key). Open that record to edit it, or use a different value.','ORA-01400':'A required field is blank. Fill in every field marked Required and try again.','ORA-02290':'One of the selected values is not allowed. Choose an available option.','ORA-02291':'A selected category or related record does not exist. Choose an available record or leave it unassigned.','ORA-12899':'One of the fields is longer than allowed. Shorten it and try again.'};
    const databaseMessage=oracleMessages[oracleCode];
    const status=error instanceof HttpException?error.getStatus():databaseMessage?400:500;
    if(status>=500)this.logger.error(`requestId=${requestId} method=${req.method} path=${req.path}`,error instanceof Error?error.stack:undefined);
    const response=error instanceof HttpException?error.getResponse():null;
    const rawMessage=typeof response==='string'?response:(response as any)?.message;
    const message=status>=500?'An unexpected error occurred.':databaseMessage|| (Array.isArray(rawMessage)?rawMessage.join(', '):rawMessage||'Request failed');
    res.status(status).json({error:{status,code:status>=500?'INTERNAL_ERROR':`HTTP_${status}`,message,requestId}});
  }
}
