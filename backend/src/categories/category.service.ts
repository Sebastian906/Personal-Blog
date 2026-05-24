import { ConflictException, Injectable, InternalServerErrorException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { TranslationService } from 'src/common/services/translation.service';

@Injectable()
export class CategoryService {
    constructor(
        @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
        private readonly translationService: TranslationService,
    ) { }

    async create(dto: CreateCategoryDto): Promise<CategoryDocument> {
        try {
            const existing = await this.categoryModel.findOne({ slug: dto.slug });
            if (existing) {
                throw new ConflictException('Ya existe una categoría con esa ficha (slug).');
            }

            const category = new this.categoryModel(dto);
            return await category.save();
        } catch (error) {
            if (error instanceof ConflictException) throw error;
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async findAll(): Promise<CategoryDocument[]> {
        try {
            return await this.categoryModel.find().sort({ name: 1 }).lean().exec();
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async findById(categoryId: string): Promise<CategoryDocument> {
        try {
            const category = await this.categoryModel.findById(categoryId);
            if (!category) {
                throw new NotFoundException('Datos no encontrados.');
            }
            return category;
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async updateById(categoryId: string, dto: UpdateCategoryDto): Promise<CategoryDocument> {
        try {
            const category = await this.categoryModel.findByIdAndUpdate(
                categoryId,
                dto,
                { new: true },
            );
            if (!category) {
                throw new NotFoundException('Datos no encontrados.');
            }
            return category;
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async deleteById(categoryId: string): Promise<void> {
        try {
            const category = await this.categoryModel.findByIdAndDelete(categoryId);
            if (!category) {
                throw new NotFoundException('Datos no encontrados.');
            }
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            const message = error instanceof Error ? error.message : 'Error interno del servidor';
            throw new InternalServerErrorException(message);
        }
    }

    async translateBySlug(slug: string, lang: string): Promise<string> {
        if (!slug) throw new BadRequestException('Missing slug');
        if (!lang) throw new BadRequestException('Missing lang');

        const category = await this.categoryModel.findOne({ slug });
        if (!category) throw new NotFoundException('Category not found');

        // If already translated, return cached
        const existing = (category as any).translations?.[lang]?.name;
        if (existing) return existing;

        // Translate and persist
        try {
            const translated = await this.translationService.translate(category.name, lang, 'es');
            // Update translations object
            const updates = { ...((category as any).translations || {}) };
            updates[lang] = { name: translated };
            category.set('translations', updates);
            await category.save();
            return translated;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Translation error';
            throw new InternalServerErrorException(message);
        }
    }

    async translateBatch(slugs: string[], lang: string): Promise<{ slug: string; name: string }[]> {
        if (!Array.isArray(slugs) || slugs.length === 0) return [];

        const categories = await this.categoryModel.find({ slug: { $in: slugs } }).exec();

        const results: { slug: string; name: string }[] = [];

        for (const cat of categories) {
            const slug = (cat as any).slug;
            const existing = (cat as any).translations?.[lang]?.name;
            if (existing) {
                results.push({ slug, name: existing });
                continue;
            }

            try {
                const translated = await this.translationService.translate(cat.name, lang, 'es');
                const updates = { ...((cat as any).translations || {}) };
                updates[lang] = { name: translated };
                cat.set('translations', updates);
                await cat.save();
                results.push({ slug, name: translated });
            } catch (error) {
                // On error, return original name as fallback
                results.push({ slug, name: cat.name });
            }
        }

        return results;
    }
}
