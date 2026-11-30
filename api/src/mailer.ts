import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';

@Injectable()
export class Mailer {
  private readonly logger=new Logger(Mailer.name);
  private readonly transport?:Transporter;
  constructor(){
    if(process.env.SMTP_HOST)this.transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==='true',auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}:undefined});
  }
  async notify(subject:string,text:string){const to=process.env.NOTIFICATION_EMAIL,from=process.env.MAIL_FROM;if(!this.transport||!to||!from){this.logger.warn('Email notification skipped: SMTP or notification address is not configured');return}try{await this.transport.sendMail({from,to,subject,text})}catch(error){this.logger.error('Email notification delivery failed',error instanceof Error?error.message:undefined)}}
}
