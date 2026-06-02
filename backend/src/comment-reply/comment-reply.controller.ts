import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import { CommentReplyService } from './comment-reply.service';
import { CreateCommentReplyDto } from './dto/create-comment-reply.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('comment-reply')
export class CommentReplyController {
    constructor(private readonly commentReplyService: CommentReplyService) { }

    @Post('add')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async addReply(@Body() dto: CreateCommentReplyDto) {
        const reply = await this.commentReplyService.create(dto);
        return { success: true, message: 'Respuesta publicada.', reply };
    }

    @Get('get/:commentId')
    @HttpCode(HttpStatus.OK)
    async getReplies(@Param('commentId') commentId: string) {
        const replies = await this.commentReplyService.findByCommentId(commentId);
        return { success: true, replies };
    }

    @Get('batch/:commentIds')
    @HttpCode(HttpStatus.OK)
    async getRepliesBatch(@Param('commentIds') commentIds: string) {
        const ids = commentIds.split(',').filter(Boolean);
        const repliesMap = await this.commentReplyService.findByCommentIds(ids);
        return { success: true, repliesMap };
    }

    @Get('count/:commentId')
    @HttpCode(HttpStatus.OK)
    async getReplyCount(@Param('commentId') commentId: string) {
        const count = await this.commentReplyService.countByCommentId(commentId);
        return { success: true, count };
    }

    @Delete('delete/:replyId')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async deleteReply(@Param('replyId') replyId: string) {
        await this.commentReplyService.deleteById(replyId);
        return { success: true, message: 'Respuesta eliminada.' };
    }
}