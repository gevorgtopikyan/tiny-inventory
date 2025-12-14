import { IsString, IsNotEmpty, IsEnum, IsNumber, IsInt, Min, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Category } from '@prisma/client';

export class CreateProductDto {
  @ApiProperty({ example: 'Laptop Pro 15' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: Category, example: Category.ELECTRONICS })
  @IsEnum(Category)
  category: Category;

  @ApiProperty({ example: 1299.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 25 })
  @IsInt()
  @Min(0)
  quantity: number;

  @ApiProperty({ example: 'uuid-of-store' })
  @IsUUID()
  storeId: string;
}
