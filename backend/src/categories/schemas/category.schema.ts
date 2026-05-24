import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({
    timestamps: true,
    collection: 'categories',
})
export class Category {
    @Prop({
        type: String,
        required: true,
        trim: true,
    })
    name: string;

    @Prop({
        type: String,
        required: true,
        unique: true,
        trim: true,
    })
    slug: string;

    @Prop({
        type: String,
        trim: true,
        default: null,
    })
    icon?: string;

    @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
    translations?: Record<string, { name?: string }>;
}

export const CategorySchema = SchemaFactory.createForClass(Category);