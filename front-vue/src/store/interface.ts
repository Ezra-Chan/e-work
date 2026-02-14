/* GlobalState */
export interface GlobalState {
  token: string;
  userInfo: IUserInfo | undefined;
  isCollapse: boolean;
  isDark: boolean;
  breadcrumb: boolean;
  breadcrumbIcon: boolean;
  maximize: boolean;
  primary: string;
}
