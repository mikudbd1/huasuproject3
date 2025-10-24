'use client';
import { useState, useEffect } from 'react';
import { postApi } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

export default function Home() {
  // 使用默认值初始化，防止服务器端渲染问题
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(typeof window === 'undefined' ? false : true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSection, setActiveSection] = useState('all');
  
  const { user, hasPermission } = useAuth();

  // 获取帖子列表
  useEffect(() => {
    // 只在客户端执行数据获取
    if (typeof window === 'undefined') {
      return;
    }

    const fetchPosts = async () => {
      try {
        setLoading(true);
        const filters = {};
        
        if (activeCategory !== 'all') {
          filters.category = activeCategory;
        }
        
        if (activeSection !== 'all') {
          filters.section = activeSection;
        }
        
        // 添加错误处理的获取帖子函数
        try {
          const response = await postApi.getPosts(filters);
          
          if (response && response.success) {
            setPosts(response.data || []);
          } else {
            setError(response?.error || '获取帖子失败');
          }
        } catch (apiErr) {
          console.warn('API call failed, using mock data:', apiErr);
          // 使用模拟数据防止页面空白
          setPosts([
            {
              id: '1',
              title: '欢迎来到花苏论坛',
              content: '这是一个示例帖子，实际数据将在您配置Supabase后显示。',
              category: 'general',
              author_name: 'admin',
              created_at: new Date().toISOString(),
              comment_count: 0,
              like_count: 0,
              tags: ['示例']
            }
          ]);
        }
      } catch (err) {
        setError('获取帖子失败，请稍后重试');
        console.error('Failed to fetch posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [activeCategory, activeSection]);


  // 分类列表
  const categories = [
    { id: 'all', name: '全部' },
    { id: 'tech', name: '技术' },
    { id: 'life', name: '生活' },
    { id: 'game', name: '游戏' },
    { id: 'creative', name: '创作' },
    { id: 'share', name: '分享' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary">花苏论坛</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <span className="text-gray-700">欢迎, {user.user_metadata?.username || user.email}</span>
                  <button className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90">
                    发帖
                  </button>
                  <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100">
                    登出
                  </button>
                </>
              ) : (
                <>
                  <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100">
                    登录
                  </button>
                  <button className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90">
                    注册
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 分类筛选 */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <button
              key={category.id}
              className={`px-4 py-2 rounded-full ${activeCategory === category.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* 帖子列表 */}
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            <p className="mt-2 text-gray-600">加载中...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8 text-red-500">
            <p>加载失败: {error}</p>
            <button 
              className="mt-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
              onClick={() => window.location.reload()}
            >
              重试
            </button>
          </div>
        ) : posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((post) => (
              <article 
                key={post.id} 
                className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-1">
                      {post.title}
                      {post.is_points_locked && (
                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                          积分解锁 {post.points_required} 积分
                        </span>
                      )}
                    </h2>
                    <div className="flex items-center text-sm text-gray-500 mb-2">
                      <span>{post.author_name}</span>
                      <span className="mx-2">•</span>
                      <span>{new Date(post.created_at).toLocaleString()}</span>
                      <span className="mx-2">•</span>
                      <span>{post.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 flex items-center">
                      <i className="fa fa-heart-o mr-1"></i> {post.like_count || 0}
                    </span>
                    <span className="text-sm text-gray-500 flex items-center">
                      <i className="fa fa-comment-o mr-1"></i> {post.comment_count || 0}
                    </span>
                  </div>
                </div>
                <p className="text-gray-700 mb-4 line-clamp-2">
                  {post.content}
                </p>
                <div className="flex justify-between items-center">
                  <div className="flex flex-wrap gap-1">
                    {post.tags && post.tags.map((tag, index) => (
                      <span key={index} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button className="text-primary hover:text-primary/80 text-sm">
                    查看详情
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-100">
            <p className="text-gray-500">暂无帖子</p>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500">花苏论坛 © {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}