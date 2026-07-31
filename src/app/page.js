"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { Plus, Pencil, Trash2, X, Video } from "lucide-react";

export default function Home() {
  const [topics, setTopics] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTopicId, setCurrentTopicId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    course: "",
    title: "",
    video: "",
  });

  const topicsCollectionRef = collection(db, "topics");

  // Fetch topics from Firestore
  const fetchTopics = async () => {
    try {
      const data = await getDocs(topicsCollectionRef);
      setTopics(data.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    } catch (error) {
      console.error("Error fetching topics: ", error);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  const uniqueCourses = [...new Set(topics.map((topic) => topic.course).filter(Boolean))].sort();
  const filteredTopics = selectedCourse === "All"
    ? topics
    : topics.filter((topic) => topic.course === selectedCourse);

  // Handle Form Submission (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (currentTopicId) {
        const topicDoc = doc(db, "topics", currentTopicId);
        await updateDoc(topicDoc, formData);
      } else {
        await addDoc(topicsCollectionRef, formData);
      }

      closeModal();
      await fetchTopics();
    } catch (error) {
      console.error("Error saving topic: ", error);
      setErrorMessage(error.message || "Unable to save topic. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this topic?")) {
      try {
        const topicDoc = doc(db, "topics", id);
        await deleteDoc(topicDoc);
        fetchTopics();
      } catch (error) {
        console.error("Error deleting topic: ", error);
      }
    }
  };

  // Open Modal for Edit
  const handleEdit = (topic) => {
    setErrorMessage("");
    setFormData({
      course: topic.course,
      title: topic.title,
      video: topic.video,
    });
    setCurrentTopicId(topic.id);
    setIsModalOpen(true);
  };

  // Close & Reset Modal
  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentTopicId(null);
    setErrorMessage("");
    setFormData({ course: "", title: "", video: "" });
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Topics Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage courses, titles, and video resources.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg shadow font-medium transition-all"
        >
          <Plus size={20} /> Add Topic
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="text-sm text-gray-600">
          Showing {filteredTopics.length} topic{filteredTopics.length === 1 ? "" : "s"}
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <span className="font-medium">Filter by course</span>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="All">All courses</option>
            {uniqueCourses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Topics Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="py-4 px-6">Course</th>
                <th className="py-4 px-6">Title</th>
                <th className="py-4 px-6">Video Link</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {filteredTopics.length > 0 ? (
                filteredTopics.map((topic) => (
                  <tr key={topic.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 font-medium text-gray-900">{topic.course}</td>
                    <td className="py-4 px-6 text-gray-700">{topic.title}</td>
                    <td className="py-4 px-6">
                      {topic.video ? (
                        <a
                          href={topic.video}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-medium"
                        >
                          <Video size={16} /> Watch Video
                        </a>
                      ) : (
                        <span className="text-gray-400 italic">No video</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right space-x-3">
                      <button
                        onClick={() => handleEdit(topic)}
                        className="text-gray-500 hover:text-indigo-600 transition-colors p-1"
                        title="Edit"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(topic.id)}
                        className="text-gray-500 hover:text-red-600 transition-colors p-1"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-gray-400">
                    No topics found for this course. Try another filter or add a new topic.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-lg text-gray-900">
                {currentTopicId ? "Edit Topic" : "Add New Topic"}
              </h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Course
                </label>
                <input
                  type="text"
                  required
                  value={formData.course}
                  onChange={(e) => {
                    setErrorMessage("");
                    setFormData({ ...formData, course: e.target.value });
                  }}
                  placeholder="e.g. Mathematics"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => {
                    setErrorMessage("");
                    setFormData({ ...formData, title: e.target.value });
                  }}
                  placeholder="e.g. Introduction to Algebra"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Video URL
                </label>
                <input
                  type="url"
                  value={formData.video}
                  onChange={(e) => {
                    setErrorMessage("");
                    setFormData({ ...formData, video: e.target.value });
                  }}
                  placeholder="https://youtube.com/..."
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>

              {errorMessage && (
                <p className="text-sm text-red-600">{errorMessage}</p>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm shadow transition-all"
                >
                  {isSubmitting ? "Saving..." : currentTopicId ? "Save Changes" : "Add Topic"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
