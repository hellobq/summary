import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import type { Theme } from 'vitepress';
// import Giscus from './Giscus.vue';
import './custom.css';

const theme: Theme = {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      // 暂时隐藏评论系统
      // 'doc-after': () => h(Giscus),
    });
  },
};

export default theme;
