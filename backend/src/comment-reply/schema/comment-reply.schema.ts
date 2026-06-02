import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CommentReplyDocument = HydratedDocument<CommentReply>;

@Schema({ timestamps: true, collection: 'commentreplies' })
export class CommentReply {
    @Prop({ type: Types.ObjectId, required: true, ref: 'Comment' })
    commentId: Types.ObjectId;

    @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
    author: Types.ObjectId;

    @Prop({ type: String, required: true, trim: true })
    reply: string;
}

export const CommentReplySchema = SchemaFactory.createForClass(CommentReply);

CommentReplySchema.index({ commentId: 1, createdAt: 1 });
