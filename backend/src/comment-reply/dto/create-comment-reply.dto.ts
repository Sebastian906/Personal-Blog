import { IsMongoId, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateCommentReplyDto {
    @IsNotEmpty({ message: 'El comentario padre es requerido.' })
    @IsMongoId({ message: 'El comentario debe ser un ID válido.' })
    commentId: string;

    @IsNotEmpty({ message: 'El autor es requerido.' })
    @IsMongoId({ message: 'El autor debe ser un ID válido.' })
    author: string;

    @IsNotEmpty({ message: 'La respuesta es requerida.' })
    @IsString({ message: 'La respuesta debe ser texto.' })
    @MinLength(2, { message: 'La respuesta debe tener al menos 2 caracteres.' })
    reply: string;
}