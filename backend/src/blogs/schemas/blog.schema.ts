import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type BlogDocument = HydratedDocument<Blog>;

export interface BlogTranslations {
    en?: { title?: string; blogContent?: string; tags?: string[] };
    [lang: string]: { title?: string; blogContent?: string; tags?: string[] } | undefined;
}

@Schema({ timestamps: true, collection: 'blogs' })
export class Blog {
    @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
    author: Types.ObjectId;

    @Prop({ type: Types.ObjectId, required: true, ref: 'Category' })
    category: Types.ObjectId;

    @Prop({ type: String, required: true, trim: true })
    title: string;

    @Prop({ type: String, required: true, unique: true, trim: true })
    slug: string;

    @Prop({ type: String, required: true, trim: true })
    blogContent: string;

    @Prop({ type: String, required: true, trim: true })
    featuredImage: string;

    @Prop({ type: [String], default: [] })
    tags: string[];

    @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
    translations: BlogTranslations;
}

export const BlogSchema = SchemaFactory.createForClass(Blog);

BlogSchema.index({ tags: 1 });