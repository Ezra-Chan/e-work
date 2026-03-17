/**
 * @description: 性别
 */
enum SEX {
  MALE = '男',
  FEMALE = '女',
}

/**
 * @description: 学历
 */
enum EDUCATION {
  NULL = '无',
  PRIMARY = '小学',
  JUNIOR_HIGH = '初中',
  SECONDARY = '中专',
  SENIOR_HIGH = '高中',
  JUNIOR_COLLEGE = '大专',
  UNDERGRADUATE = '本科',
  MASTER = '硕士',
  DOCTOR = '博士',
  OTHER = '其它',
}

/**
 * @description: 婚姻状况
 */
enum MARITAL_STATUS {
  UNMARRIED = '未婚',
  MARRIED = '已婚',
  DIVORCED = '离异',
  WIDOWED = '丧偶',
}

/**
 * @description: 员工类型
 */
enum EMPLOYEE_TYPE {
  FULL_TIME = '全职',
  PART_TIME = '兼职',
  INTERNSHIP = '实习',
  OUTSOURCING = '外包',
}

/**
 * @description: 员工状态
 */
enum EMPLOYEE_STATUS {
  ON_JOB = '正式',
  PROBATION = '试用',
  LEAVE = '离职',
  RETIRE = '退休',
  OTHER = '其它',
}

/**
 * @description: 政治面貌
 */
enum POLITICAL_STATUS {
  PARTY_MEMBER = '党员',
  LEAGUE_MEMBER = '团员',
  MASS = '群众',
  OTHER = '其它',
}

/**
 * @description: 角色
 */
declare interface IRole {
  id: number;
  name: string;
  sort?: number;
}

/**
 * @description: 菜单
 */
declare interface IMenu {
  id: number;
  name: string;
  title: string;
  path: string;
  component?: string;
  icon?: string;
  parentId?: number;
  sort?: number;
  isShow?: boolean;
  isLink?: string;
  isKeepAlive?: boolean;
  isAffix?: boolean;
  isIframe?: boolean;
  children?: IMenu[];
}

/**
 * @description: 职位
 */
declare interface IPosition {
  id: number;
  name: string;
  sort?: number;
}

/**
 * @description: 部门
 */
declare interface IDepartment {
  id: number;
  name: string;
  email?: string;
  managerId?: number;
  manager?: IUserInfo;
  parentId?: number;
  parent?: IDepartment;
  children?: IDepartment[];
  sort?: number;
}

/**
 * @description: 用户信息
 */
declare interface IUserInfo {
  // 个人信息
  id: number;
  loginName: string;
  password?: string;
  realName: string;
  sex?: SEX;
  avatar?: string;
  email?: string;
  phoneNumber?: string;
  idCard?: string;
  maritalStatus?: MARITAL_STATUS;
  nativePlace?: string;
  politicalStatus?: POLITICAL_STATUS;
  nation?: number;
  nationId?: number;
  nationName?: string;
  accountLocation?: string;
  address?: string;
  signature?: string;

  // 学历信息
  education?: EDUCATION;
  graduateSchool?: string;
  graduateTime?: string;

  // 工作信息
  role?: IRole;
  roleId?: number;
  roleName?: string;
  deptId?: number;
  deptName?: string;
  position?: IPosition;
  positionId?: number;
  positionName?: string;
  department?: IDepartment;
  leader?: Partial<IUserInfo>;
  leaderId?: number;
  leaderName?: string;
  joinTime?: Date;
  employeeType?: EMPLOYEE_TYPE;
  employeeStatus?: EMPLOYEE_STATUS;

  // 账户信息
  bankCard?: string;
  socialSecurity?: string;
  accumulationFund?: string;

  // 其它信息
  enable?: boolean;
  updateTime?: Date;
  lastLoginIp?: string;
  lastLoginTime?: Date;
}

declare interface IFaceInfo {
  face_token: string;
  ctime: string;
}

declare interface IUserFaceList {
  face_list: (IFaceInfo | string)[];
}

declare interface IPwdForm {
  oldPwd: string;
  newPwd: string;
  confirmPwd?: string;
}
