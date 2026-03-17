import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBody } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@ApiTags('菜单')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @ApiOperation({ summary: '初始化菜单数据' })
  @Post('init')
  initMenus() {
    return this.menuService.initMenus();
  }

  @ApiOperation({ summary: '创建菜单' })
  @ApiBody({ type: CreateMenuDto, description: '菜单信息' })
  @Post()
  create(@Body() createMenuDto: CreateMenuDto) {
    return this.menuService.create(createMenuDto);
  }

  @ApiOperation({ summary: '获取所有菜单' })
  @Get()
  findAll() {
    return this.menuService.findAll();
  }

  @ApiOperation({ summary: '获取菜单树' })
  @Get('tree')
  findAllTree() {
    return this.menuService.findAllTree();
  }

  @ApiOperation({ summary: '获取用户菜单' })
  @ApiParam({ name: 'userId', description: '用户ID' })
  @Get('user/:userId')
  findUserMenus(@Param('userId') userId: string) {
    return this.menuService.findUserMenus(+userId);
  }

  @ApiOperation({ summary: '获取指定菜单' })
  @ApiParam({ name: 'id', description: '菜单ID' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.menuService.findOne(+id);
  }

  @ApiOperation({ summary: '更新指定菜单' })
  @ApiParam({ name: 'id', description: '菜单ID' })
  @ApiBody({ type: UpdateMenuDto, description: '菜单信息' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMenuDto: UpdateMenuDto) {
    return this.menuService.update(+id, updateMenuDto);
  }

  @ApiOperation({ summary: '删除指定菜单' })
  @ApiParam({ name: 'id', description: '菜单ID' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.menuService.remove(+id);
  }
}
