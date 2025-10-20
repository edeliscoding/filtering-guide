// ```jsx
// // app/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function FilterPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
 const [filters, setFilters] = useState({
  search: '',
  category: '',
  type: [],
  minSalary: 0,
  maxSalary: 200000,
  date: '',
  time: '',
  experience: '',
  tags: [], // ← Add this line
});

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('date_desc');
  const [totalPages, setTotalPages] = useState(1);

  const fetchJobs = async () => {
    setLoading(true);
    let query = supabase.from('jobs').select('*', { count: 'exact' });

    if (filters.search) query = query.ilike('title', `%${filters.search}%`);
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.type.length) query = query.in('type', filters.type);
    if (filters.minSalary) query = query.gte('salary', filters.minSalary);
    if (filters.maxSalary) query = query.lte('salary', filters.maxSalary);
    if (filters.experience) query = query.eq('experience', filters.experience);

    if (sort === 'date_asc') query = query.order('created_at', { ascending: true });
    else if (sort === 'date_desc') query = query.order('created_at', { ascending: false });
    else if (sort === 'salary_asc') query = query.order('salary', { ascending: true });
    else if (sort === 'salary_desc') query = query.order('salary', { ascending: false });
    if (filters.tags.length) query = query.contains('tags', filters.tags);
    const { data, count, error } = await query.range((page - 1) * 5, page * 5 - 1);
    if (!error) {
      setJobs(data);
      setTotalPages(Math.ceil(count / 5));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, [filters, page, sort]);

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Job Filters (Supabase + Next.js App Router)</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="border p-2 rounded"
        />

        <select
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All Categories</option>
          <option value="Engineering">Engineering</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
        </select>

        <div>
          <label className="block text-sm font-semibold mb-1">Job Type</label>
          {['Full-Time', 'Part-Time', 'Remote'].map((t) => (
            <label key={t} className="block">
              <input
                type="checkbox"
                checked={filters.type.includes(t)}
                onChange={(e) => {
                  const newTypes = e.target.checked
                    ? [...filters.type, t]
                    : filters.type.filter((v) => v !== t);
                  handleFilterChange('type', newTypes);
                }}
              />{' '}
              {t}
            </label>
          ))}
        </div>

        <div>
          <label className="block text-sm font-semibold">Salary Range</label>
          <input
            type="range"
            min="0"
            max="200000"
            value={filters.maxSalary}
            onChange={(e) => handleFilterChange('maxSalary', Number(e.target.value))}
            className="w-full"
          />
          <span>${filters.maxSalary}</span>
        </div>

        <div>
          <label>Date</label>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => handleFilterChange('date', e.target.value)}
            className="border p-2 rounded w-full"
          />
        </div>

        <div>
          <label>Time</label>
          <input
            type="time"
            value={filters.time}
            onChange={(e) => handleFilterChange('time', e.target.value)}
            className="border p-2 rounded w-full"
          />
        </div>

        <div>
          <label>Experience</label>
          {['Junior', 'Mid', 'Senior'].map((lvl) => (
            <label key={lvl} className="block">
              <input
                type="radio"
                name="experience"
                value={lvl}
                checked={filters.experience === lvl}
                onChange={() => handleFilterChange('experience', lvl)}
              />{' '}
              {lvl}
            </label>
          ))}
        </div>

        <div>
          <label>Sort</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border p-2 rounded w-full"
          >
            <option value="date_desc">Newest</option>
            <option value="date_asc">Oldest</option>
            <option value="salary_desc">Salary High-Low</option>
            <option value="salary_asc">Salary Low-High</option>
          </select>
        </div>
      </div>
      {/* Tag-based Filters */}
<div>
  <label className="block text-sm font-semibold mb-1">Tags</label>
  <div className="flex flex-wrap gap-2">
    {['React', 'Next.js', 'Node.js', 'Figma', 'SEO', 'Python', 'AWS'].map((tag) => (
      <button
        key={tag}
        onClick={() => {
          const newTags = filters.tags?.includes(tag)
            ? filters.tags.filter((t) => t !== tag)
            : [...(filters.tags || []), tag];
          handleFilterChange('tags', newTags);
        }}
        className={`px-3 py-1 rounded-full border text-sm ${
          filters.tags?.includes(tag)
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-gray-100 text-gray-700'
        }`}
      >
        {tag}
      </button>
    ))}
  </div>
</div>


      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div key={job.id} className="border p-4 rounded">
              <h2 className="font-semibold">{job.title}</h2>
              <p>{job.category} • {job.type}</p>
              <p>${job.salary} • {job.experience}</p>
              <p className="text-sm text-gray-500">{new Date(job.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="border px-4 py-2 rounded disabled:opacity-50"
        >
          Prev
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="border px-4 py-2 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
// ```

// **Instructions:**
// 1. Create a new Next.js 14 App Router project.
// 2. Run: `npm install @supabase/supabase-js`.
// 3. Add environment variables in `.env.local`:
//    ```bash
//    NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
//    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
//    ```
// 4. Create a `jobs` table in Supabase with columns: `id`, `title`, `category`, `type`, `salary`, `experience`, `created_at`.
// 5. Run `npm run dev` and open the app.

// Would you like me to add **tag-based filters (clickable badges)** next?
