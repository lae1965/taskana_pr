import {
  AutoIncrement,
  Column,
  DataType,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';

@Table({ tableName: 'json-files' })
export class JsonFile extends Model<
  InferAttributes<JsonFile>,
  InferCreationAttributes<JsonFile>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare filename: string;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare description: string;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare extension: string;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare size: string;

  @ApiProperty()
  @Column({ type: DataType.BLOB })
  declare content: Buffer;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare key: string;

  @ApiProperty()
  @Column({ type: DataType.DATE })
  declare createdAt: Date;

  @ApiProperty()
  @Column({ type: DataType.DATE })
  declare updatedAt: Date;
}
