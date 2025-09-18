import { IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

class TaskContext {
    @IsUUID()
    @IsOptional()
    existingDeviceId?: string;
}

export class CreateAiTaskDto {
    @IsString()
    @IsNotEmpty()
    fileKey: string;

    @IsObject()
    context: TaskContext;
}