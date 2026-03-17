import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Menu } from './entities/menu.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu) private menuRepository: Repository<Menu>
  ) {}

  /**
   * 初始化菜单数据
   */
  async initMenus(): Promise<{ message: string }> {
    // 检查是否已有菜单
    const count = await this.menuRepository.count();
    if (count > 0) {
      // 清空现有菜单
      await this.menuRepository.clear();
    }

    // 初始化菜单数据 - 按照两层结构设计
    const menus = [
      // 首页
      {
        name: 'dashboard',
        title: '首页',
        path: '/dashboard',
        component: 'dashboard/Index',
        icon: 'HomeFilled',
        sort: 0,
        isShow: true,
        isKeepAlive: true,
        isAffix: true,
        isIframe: false,
        isLink: '',
        parentId: null,
      },
      // 个人中心
      {
        name: 'self',
        title: '个人中心',
        path: '/self',
        component: 'self/Index',
        icon: 'User',
        sort: 1,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: null,
      },
      // 一级菜单 - 系统管理
      {
        name: 'systemManage',
        title: '系统管理',
        path: '/system',
        component: 'parent',
        icon: 'Setting',
        sort: 2,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: null,
      },
      // 系统管理子菜单
      {
        name: 'userManage',
        title: '用户管理',
        path: '/userManage',
        component: 'user/Index',
        icon: 'User',
        sort: 1,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1, // 对应 systemManage 的 ID
      },
      {
        name: 'departmentManage',
        title: '部门管理',
        path: '/departmentManage',
        component: 'department/Index',
        icon: 'OfficeBuilding',
        sort: 2,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1,
      },
      {
        name: 'roleManage',
        title: '角色管理',
        path: '/roleManage',
        component: 'role/Index',
        icon: 'UserFilled',
        sort: 3,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1,
      },
      {
        name: 'positionManage',
        title: '岗位管理',
        path: '/positionManage',
        component: 'position/Index',
        icon: 'Briefcase',
        sort: 4,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1,
      },
      {
        name: 'menuManage',
        title: '菜单管理',
        path: '/menuManage',
        component: 'menu/MenuManage',
        icon: 'Menu',
        sort: 5,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1,
      },
      {
        name: 'dictManage',
        title: '字典管理',
        path: '/dictManage',
        component: 'dict/Index',
        icon: 'Collection',
        sort: 6,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1,
      },
      {
        name: 'timingTask',
        title: '定时任务',
        path: '/timingTask',
        component: 'task/TimingTask',
        icon: 'Clock',
        sort: 7,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1,
      },
      {
        name: 'systemLog',
        title: '系统日志',
        path: '/systemLog',
        component: 'log/SystemLog',
        icon: 'Document',
        sort: 8,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 1,
      },
      // 一级菜单 - 办公管理
      {
        name: 'officeManage',
        title: '办公管理',
        path: '/office',
        component: 'parent',
        icon: 'OfficeBuilding',
        sort: 3,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: null,
      },
      // 办公管理子菜单
      {
        name: 'taskManage',
        title: '任务管理',
        path: '/taskManage',
        component: 'task/Index',
        icon: 'Collection',
        sort: 1,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 2, // 对应 officeManage 的 ID
      },
      {
        name: 'scheduleManage',
        title: '日程管理',
        path: '/scheduleManage',
        component: 'schedule/Index',
        icon: 'Calendar',
        sort: 2,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 2,
      },
      {
        name: 'attendanceManage',
        title: '考勤管理',
        path: '/attendanceManage',
        component: 'attendance/Index',
        icon: 'Timer',
        sort: 3,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 2,
      },
      {
        name: 'fileManage',
        title: '文件管理',
        path: '/fileManage',
        component: 'file/Index',
        icon: 'Folder',
        sort: 4,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 2,
      },
      {
        name: 'noticeManage',
        title: '公告管理',
        path: '/noticeManage',
        component: 'notice/Index',
        icon: 'Notification',
        sort: 5,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 2,
      },
      {
        name: 'processManage',
        title: '流程管理',
        path: '/processManage',
        component: 'process/List',
        icon: 'Stamp',
        sort: 6,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 2,
      },
      // 一级菜单 - 审批管理
      {
        name: 'approvalManage',
        title: '审批管理',
        path: '/approval',
        component: 'parent',
        icon: 'Stamp',
        sort: 4,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: null,
      },
      // 审批管理子菜单
      {
        name: 'myApproval',
        title: '我的审批',
        path: '/myApproval',
        component: 'approval/MyApproval',
        icon: 'Check',
        sort: 1,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 3, // 对应 approvalManage 的 ID
      },
      {
        name: 'approvalProcess',
        title: '审批流程',
        path: '/approvalProcess',
        component: 'approval/Process',
        icon: 'Guide',
        sort: 2,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 3,
      },
      {
        name: 'processDesigner',
        title: '流程设计器',
        path: '/processDesigner',
        component: 'approval/Designer',
        icon: 'Edit',
        sort: 3,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 3,
      },
      // 一级菜单 - 报表统计
      {
        name: 'reportManage',
        title: '报表统计',
        path: '/report',
        component: 'parent',
        icon: 'DataAnalysis',
        sort: 5,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: null,
      },
      // 报表统计子菜单
      {
        name: 'statisticalAnalysis',
        title: '统计分析',
        path: '/statisticalAnalysis',
        component: 'report/Statistics',
        icon: 'PieChart',
        sort: 1,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 4, // 对应 reportManage 的 ID
      },
      {
        name: 'dataReport',
        title: '数据报表',
        path: '/dataReport',
        component: 'report/DataReport',
        icon: 'DocumentCopy',
        sort: 2,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 4,
      },
      {
        name: 'chartDisplay',
        title: '图表展示',
        path: '/chartDisplay',
        component: 'report/Chart',
        icon: 'Histogram',
        sort: 3,
        isShow: true,
        isKeepAlive: true,
        isAffix: false,
        isIframe: false,
        isLink: '',
        parentId: 4,
      },
    ];

    await this.menuRepository.save(menus);
    return { message: '菜单数据初始化成功' };
  }

  async create(createMenuDto: CreateMenuDto): Promise<Menu> {
    const menu = this.menuRepository.create(createMenuDto);
    return this.menuRepository.save(menu);
  }

  async findAll(): Promise<Menu[]> {
    return this.menuRepository.find({
      order: { sort: 'ASC' },
    });
  }

  async findAllTree(): Promise<Menu[]> {
    const menus = await this.menuRepository.find({
      order: { sort: 'ASC' },
    });
    return this.buildTree(menus);
  }

  async findUserMenus(userId: number): Promise<Menu[]> {
    // TODO: 根据用户角色获取菜单
    const menus = await this.menuRepository.find({
      where: { isShow: true },
      order: { sort: 'ASC' },
    });
    return this.buildTree(menus);
  }

  async findOne(id: number): Promise<Menu> {
    const menu = await this.menuRepository.findOne({ where: { id } });
    if (!menu) {
      throw new NotFoundException(`菜单ID ${id} 不存在`);
    }
    return menu;
  }

  async update(id: number, updateMenuDto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.findOne(id);
    Object.assign(menu, updateMenuDto);
    return this.menuRepository.save(menu);
  }

  async remove(id: number): Promise<void> {
    const menu = await this.findOne(id);
    // 检查是否有子菜单
    const children = await this.menuRepository.find({
      where: { parentId: id },
    });
    if (children.length > 0) {
      // 删除子菜单
      await this.menuRepository.remove(children);
    }
    await this.menuRepository.remove(menu);
  }

  private buildTree(menus: Menu[]): Menu[] {
    const map: Record<number, Menu> = {};
    const result: Menu[] = [];

    menus.forEach(menu => {
      map[menu.id] = { ...menu, children: [] };
    });

    menus.forEach(menu => {
      if (menu.parentId === null || menu.parentId === 0) {
        result.push(map[menu.id]);
      } else {
        const parent = map[menu.parentId];
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(map[menu.id]);
        }
      }
    });

    return result;
  }
}
