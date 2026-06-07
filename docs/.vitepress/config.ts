import { defineConfig } from 'vitepress';

const repository = process.env.GITHUB_REPOSITORY;
const repositoryName = repository?.split('/')[1] ?? '';
const isUserOrOrgPagesRepo = repositoryName.endsWith('.github.io');
const base = repository
  ? isUserOrOrgPagesRepo
    ? '/'
    : `/${repositoryName}/`
  : '/';

export default defineConfig({
  lang: 'zh-CN',
  title: '前端技术札记 | BaiQiang',
  description: 'BaiQiang 的个人前端技术博客，聚焦前端基础、工程化、性能优化与架构设计。',
  base,
  lastUpdated: true,
  cleanUrls: true,
  themeConfig: {
    logo: '/favicon.svg',
    nav: [
      { text: '首页', link: '/' },
      { text: '文章列表', link: '/posts/' },
    ],
    search: {
      provider: 'local',
    },
    socialLinks: [
      {
        icon: 'github',
        link: repository ? `https://github.com/${repository}` : 'https://github.com/你的用户名/你的仓库名',
      },
    ],
    footer: {
      message: 'Powered by VitePress + GitHub Pages',
      copyright: `Copyright © ${new Date().getFullYear()} BaiQiang`,
    },
  },
  sitemap: {
    hostname: repository
      ? isUserOrOrgPagesRepo
        ? `https://${repositoryName}/`
        : `https://${repository.split('/')[0]}.github.io/${repositoryName}/`
      : 'https://example.com/',
  },
});
