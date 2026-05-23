import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BlogsService } from './blogs.service';
import { BlogsController } from './blogs.controller';
import { Blog, BlogSchema } from './schemas/blog.schema';
import { ConfigModule } from '@nestjs/config';
import { Category, CategorySchema } from 'src/categories/schemas/category.schema';
import { CommonModule } from '../common/common.module';
import { BlogLike, BlogLikeSchema } from '../blog-like/schemas/blog-like.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Blog.name, schema: BlogSchema },
      { name: Category.name, schema: CategorySchema },
      { name: BlogLike.name, schema: BlogLikeSchema },
    ]),
    ConfigModule,
    CommonModule,
  ],
  providers: [BlogsService],
  controllers: [BlogsController],
  exports: [BlogsService],
})
export class BlogsModule { }
