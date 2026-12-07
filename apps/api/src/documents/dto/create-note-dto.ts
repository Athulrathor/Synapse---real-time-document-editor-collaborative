import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateNoteDto {
    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsString()
    commentContent?: string;
}
