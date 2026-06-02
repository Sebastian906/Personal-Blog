import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommentReplyService } from './comment-reply.service';
import { CommentReplyController } from './comment-reply.controller';
import { CommentReply, CommentReplySchema } from './schema/comment-reply.schema';
import { CommonModule } from 'src/common/common.module';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: CommentReply.name, schema: CommentReplySchema },
        ]),
        CommonModule,
    ],
    providers: [CommentReplyService],
    controllers: [CommentReplyController],
    exports: [CommentReplyService],
})
export class CommentReplyModule { }