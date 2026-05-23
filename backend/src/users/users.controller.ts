import {
    BadRequestException, Controller, Delete, Get, HttpCode,
    HttpStatus, NotFoundException, Param, Put, Req, UploadedFile,
    UseGuards, UseInterceptors,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ImageFileInterceptor } from '../common/interceptors/file-upload.interceptor';
import express from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('public-profile/:userId')
    @HttpCode(HttpStatus.OK)
    async getPublicProfile(@Param('userId') userId: string) {
        const profile = await this.usersService.findPublicProfile(userId);
        if (!profile) {
            throw new NotFoundException('Usuario no encontrado.');
        }
        return { success: true, profile };
    }

    @UseGuards(JwtAuthGuard)
    @Get('get-user/:userId')
    async getUser(@Param('userId') userId: string) {
        const user = await this.usersService.findById(userId);
        if (!user) {
            throw new NotFoundException('Usuario no encontrado.');
        }
        return { success: true, message: 'Datos del usuario obtenidos.', user };
    }

    @UseGuards(JwtAuthGuard)
    @Put('update-user/:userId')
    @UseInterceptors(ImageFileInterceptor())
    async updateUser(
        @Param('userId') userId: string,
        @Req() req: express.Request,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        let dto: UpdateUserDto = {};
        const dataHeader = req.headers['x-form-data'];
        if (dataHeader) {
            try {
                dto = JSON.parse(String(dataHeader));
            } catch {
                throw new BadRequestException('El encabezado x-form-data no es un JSON válido.');
            }
        }
        const user = await this.usersService.updateById(userId, dto, file);
        if (!user) {
            throw new NotFoundException('Usuario no encontrado.');
        }
        return { success: true, message: 'Datos actualizados.', user };
    }

    @UseGuards(JwtAuthGuard)
    @Get('get-all-users')
    @HttpCode(HttpStatus.OK)
    async getAllUsers() {
        const users = await this.usersService.findAll();
        return { success: true, users };
    }

    @UseGuards(JwtAuthGuard)
    @Delete('delete/:userId')
    @HttpCode(HttpStatus.OK)
    async deleteUser(@Param('userId') userId: string) {
        await this.usersService.deleteById(userId);
        return { success: true, message: 'Usuario eliminado.' };
    }
}
