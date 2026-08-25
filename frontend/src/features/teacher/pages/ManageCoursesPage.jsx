import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';
import Button from '../../../components/Button/Button';
import { courseApi } from '../../../services/courseApi';
import LoadingState from '../../learning/components/LoadingState';

const ManageCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      
      const res = await courseApi.getAllCourses(); 
      setCourses(res.data.data.courses || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this course?')) {
      try {
        await courseApi.deleteCourse(id);
        setCourses(courses.filter(c => c._id !== id));
      } catch (err) {
        alert('Failed to delete course');
      }
    }
  };

  if (loading) return <LoadingState message="Loading your courses..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Courses</h1>
          <p className="text-gray-500">Create, update, and publish your learning materials.</p>
        </div>
        <Link to="/teacher/dashboard/courses/new">
          <Button className="flex items-center gap-2"><FiPlus /> Create New Course</Button>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
              <th className="p-4 font-medium">Course Title</th>
              <th className="p-4 font-medium">Class & Subject</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-gray-500">
                  You haven't created any courses yet.
                </td>
              </tr>
            ) : (
              courses.map(course => (
                <tr key={course._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{course.title}</td>
                  <td className="p-4 text-sm text-gray-600">Class {course.classRef?.number} • {course.subjectRef?.name}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${course.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {course.status}
                    </span>
                  </td>
                  <td className="p-4 flex items-center justify-end gap-3 text-gray-400">
                    <Link to={`/teacher/dashboard/courses/${course._id}`} className="hover:text-blue-600 transition-colors" title="Manage Chapters"><FiEdit2 size={18} /></Link>
                    <Link to={`/student/courses/${course.classRef?._id}/${course.subjectRef?._id}`} className="hover:text-green-600 transition-colors" title="Preview"><FiEye size={18} /></Link>
                    <button onClick={() => handleDelete(course._id)} className="hover:text-red-600 transition-colors" title="Delete"><FiTrash2 size={18} /></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageCoursesPage;
