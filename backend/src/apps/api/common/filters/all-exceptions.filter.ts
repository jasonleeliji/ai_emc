import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    // 标准错误响应格式（统一）：{ statusCode, message, error?, details? }
    const errorResponse: any = {
      statusCode: status,
      message: message,
    };

    // 添加error字段（仅当不是500错误时）
    if (status !== HttpStatus.INTERNAL_SERVER_ERROR) {
      errorResponse.error = exception instanceof HttpException 
        ? (exception as any).name || 'Bad Request'
        : 'Bad Request';
    }

    // 添加details字段（如果存在）
    if (exception instanceof HttpException && (exception as any).response?.message) {
      errorResponse.details = (exception as any).response?.message;
    }

    response.status(status).json(errorResponse);
  }
}