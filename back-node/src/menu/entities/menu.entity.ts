import { ApiPropertyDesc } from 'src/utils/customDecorator';
import { MenuDesc } from 'src/utils/entitiesDescription';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('menu')
export class Menu {
  @ApiPropertyDesc(MenuDesc)
  @PrimaryGeneratedColumn({ type: 'bigint', comment: MenuDesc.id })
  id: number;

  @ApiPropertyDesc(MenuDesc)
  @Column({
    name: 'parent_id',
    type: 'bigint',
    nullable: true,
    comment: MenuDesc.parentId,
  })
  parentId: number;

  @ApiPropertyDesc(MenuDesc)
  @Column({ name: 'name', comment: MenuDesc.name, length: 50 })
  name: string;

  @ApiPropertyDesc(MenuDesc)
  @Column({ name: 'title', comment: MenuDesc.title, length: 50 })
  title: string;

  @ApiPropertyDesc(MenuDesc)
  @Column({ name: 'path', comment: MenuDesc.path, length: 100 })
  path: string;

  @ApiPropertyDesc(MenuDesc)
  @Column({
    name: 'component',
    comment: MenuDesc.component,
    length: 100,
    nullable: true,
  })
  component: string;

  @ApiPropertyDesc(MenuDesc)
  @Column({ name: 'icon', comment: MenuDesc.icon, length: 50, nullable: true })
  icon: string;

  @ApiPropertyDesc(MenuDesc)
  @Column({ name: 'sort', type: 'int', default: 0, comment: '排序' })
  sort: number;

  @ApiPropertyDesc(MenuDesc)
  @Column({ name: 'is_show', type: 'tinyint', default: 1, comment: '是否显示' })
  isShow: boolean;

  @ApiPropertyDesc(MenuDesc)
  @Column({
    name: 'is_keep_alive',
    type: 'tinyint',
    default: 1,
    comment: '是否缓存',
  })
  isKeepAlive: boolean;

  @ApiPropertyDesc(MenuDesc)
  @Column({
    name: 'is_affix',
    type: 'tinyint',
    default: 0,
    comment: '是否固定',
  })
  isAffix: boolean;

  @ApiPropertyDesc(MenuDesc)
  @Column({
    name: 'is_link',
    comment: MenuDesc.isLink,
    length: 255,
    nullable: true,
  })
  isLink: string;

  @ApiPropertyDesc(MenuDesc)
  @Column({
    name: 'is_iframe',
    type: 'tinyint',
    default: 0,
    comment: '是否iframe',
  })
  isIframe: boolean;

  @OneToMany(() => Menu, menu => menu.parentId)
  children: Menu[];
}
