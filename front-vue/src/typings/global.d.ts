type ObjToKeyValArray<T> = {
  [K in keyof T]: [K, T[K]];
}[keyof T];

declare namespace Menu {
  interface MenuOptions {
    path: string;
    name: string;
    title: string;
    component?: string | (() => Promise<unknown>);
    redirect?: string;
    meta: MetaProps;
    children?: MenuOptions[];
    buttons?: MenuButton[];
  }
  interface MetaProps {
    icon: string;
    title: string;
    activeMenu?: string;
    isLink?: string;
    isHide: boolean;
    isFull: boolean;
    isAffix: boolean;
    isKeepAlive: boolean;
  }
  interface MenuButton {
    id: string;
    title: string;
    name: string;
  }
}
declare type Recordable<T = any> = Record<string, T>;

declare module 'element-plus/dist/locale/zh-cn.mjs';
