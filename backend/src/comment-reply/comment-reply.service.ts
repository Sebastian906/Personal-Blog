import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CommentReply, CommentReplyDocument } from './schema/comment-reply.schema';
import { CreateCommentReplyDto } from './dto/create-comment-reply.dto';

@Injectable()
export class CommentReplyService {
    constructor(
        @InjectModel(CommentReply.name)
        private readonly commentReplyModel: Model<CommentReplyDocument>,
    ) { }

    async create(dto: CreateCommentReplyDto): Promise<CommentReplyDocument> {
        try {
            const replyData = {
                commentId: new Types.ObjectId(dto.commentId),
                author: new Types.ObjectId(dto.author),
                reply: dto.reply,
            };
            const reply = new this.commentReplyModel(replyData);
            const saved = await reply.save();
            // Poblar author para devolverlo listo al frontend
            return saved.populate('author', 'name avatar role');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async findByCommentId(commentId: string): Promise<CommentReplyDocument[]> {
        try {
            return await this.commentReplyModel
                .find({ commentId: new Types.ObjectId(commentId) })
                .populate('author', 'name avatar role')
                .sort({ createdAt: 1 })
                .lean()
                .exec();
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async findByCommentIds(
        commentIds: string[],
    ): Promise<Record<string, CommentReplyDocument[]>> {
        try {
            const objectIds = commentIds.map((id) => new Types.ObjectId(id));
            const replies = await this.commentReplyModel
                .find({ commentId: { $in: objectIds } })
                .populate('author', 'name avatar role')
                .sort({ createdAt: 1 })
                .lean()
                .exec();

            const map: Record<string, CommentReplyDocument[]> = {};
            for (const reply of replies) {
                const key = (reply.commentId as Types.ObjectId).toString();
                if (!map[key]) map[key] = [];
                map[key].push(reply);
            }
            return map;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async countByCommentId(commentId: string): Promise<number> {
        try {
            return await this.commentReplyModel.countDocuments({
                commentId: new Types.ObjectId(commentId),
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async deleteById(replyId: string): Promise<void> {
        try {
            const reply = await this.commentReplyModel.findByIdAndDelete(replyId);
            if (!reply) throw new NotFoundException('Respuesta no encontrada.');
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async deleteByCommentId(commentId: string): Promise<void> {
        try {
            await this.commentReplyModel.deleteMany({
                commentId: new Types.ObjectId(commentId),
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }
}