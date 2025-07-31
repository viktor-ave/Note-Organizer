'use client'; // Mark as a Client Component

import { useState, useEffect } from 'react';
import { FiSearch, FiPlus, FiX, FiTag, FiCalendar, FiEdit2 } from 'react-icons/fi';

type Note = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

export default function NoteOrganizer() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'created' | 'updated'>('created');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  // Initialize with sample data if localStorage is empty
  useEffect(() => {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const parsedNotes = JSON.parse(savedNotes).map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt)
      }));
      setNotes(parsedNotes);
    } else {
      const sampleNotes: Note[] = [
        {
          id: crypto.randomUUID(),
          title: 'Welcome to To-Do List',
          content: 'This is your first note. You can edit, delete, or add new notess.',
          tags: ['welcome', 'getting-started', 'tutorial'],
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: crypto.randomUUID(),
          title: 'How to use tags',
          content: 'Add tags to organize your notes. You can filter by tags later.',
          tags: ['tips', 'organization', 'tutorial'],
          createdAt: new Date(Date.now() - 86400000), // Yesterday
          updatedAt: new Date(Date.now() - 86400000)
        },
        {
          id: crypto.randomUUID(),
          title: 'Search functionality',
          content: 'Use the search bar to find notes by keywords in title or content.',
          tags: ['search', 'features', 'tutorial'],
          createdAt: new Date(Date.now() - 172800000), // 2 days ago
          updatedAt: new Date(Date.now() - 172800000)
        }
      ];
      setNotes(sampleNotes);
      localStorage.setItem('notes', JSON.stringify(sampleNotes));
    }
  }, []);

  // Filter and sort notes whenever search, tags, or notes change
  useEffect(() => {
    let result = [...notes];
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(note => 
        note.title.toLowerCase().includes(term) || 
        note.content.toLowerCase().includes(term)
      );
    }
    
    // Filter by selected tags
    if (selectedTags.length > 0) {
      result = result.filter(note => 
        selectedTags.every(tag => note.tags.includes(tag))
      );
    }
    
    // Sort notes
    result.sort((a, b) => {
      if (sortBy === 'created') {
        return b.createdAt.getTime() - a.createdAt.getTime();
      } else {
        return b.updatedAt.getTime() - a.updatedAt.getTime();
      }
    });
    
    setFilteredNotes(result);
  }, [notes, searchTerm, selectedTags, sortBy]);

  // Get all unique tags from notes
  const allTags = Array.from(new Set(notes.flatMap(note => note.tags)));

  const saveNotesToStorage = (updatedNotes: Note[]) => {
    setNotes(updatedNotes);
    localStorage.setItem('notes', JSON.stringify(updatedNotes));
  };

  const handleAddNote = () => {
    setCurrentNote(null);
    setTitle('');
    setContent('');
    setTagsInput('');
    setIsModalOpen(true);
  };

  const handleEditNote = (note: Note) => {
    setCurrentNote(note);
    setTitle(note.title);
    setContent(note.content);
    setTagsInput(note.tags.join(', '));
    setIsModalOpen(true);
  };

  const handleDeleteNote = (id: string) => {
    const updatedNotes = notes.filter(note => note.id !== id);
    saveNotesToStorage(updatedNotes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag);
    const now = new Date();
    
    if (currentNote) {
      // Update existing note
      const updatedNotes = notes.map(note => 
        note.id === currentNote.id 
          ? { 
              ...note, 
              title, 
              content, 
              tags,
              updatedAt: now
            } 
          : note
      );
      saveNotesToStorage(updatedNotes);
    } else {
      // Add new note
      const newNote: Note = {
        id: crypto.randomUUID(),
        title,
        content,
        tags,
        createdAt: now,
        updatedAt: now
      };
      saveNotesToStorage([...notes, newNote]);
    }
    
    setIsModalOpen(false);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };

  return (
    <div className="min-h-screen bg-white p-4 md:p-8">
      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h1 className="text-3xl font-bold text-gray-800">Note Organizer</h1>
          
          <div className="relative w-full md:w-auto">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search tasks..."
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        {/* Tags filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`flex items-center px-3 py-1 rounded-full text-sm ${selectedTags.includes(tag) ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              <FiTag className="mr-1" />
              {tag}
            </button>
          ))}
        </div>
        
        {/* Sort options */}
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">Sort by:</span>
          <button
            onClick={() => setSortBy('created')}
            className={`text-sm ${sortBy === 'created' ? 'text-blue-500 font-medium' : 'text-gray-600'}`}
          >
            <FiCalendar className="inline mr-1" />
            Date Created
          </button>
          <button
            onClick={() => setSortBy('updated')}
            className={`text-sm ${sortBy === 'updated' ? 'text-blue-500 font-medium' : 'text-gray-600'}`}
          >
            <FiEdit2 className="inline mr-1" />
            Last Updated
          </button>
        </div>
      </header>
      
      {/* Notes grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNotes.map(note => (
          <div key={note.id} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-xl font-semibold text-gray-800">{note.title}</h2>
                <button 
                  onClick={() => handleDeleteNote(note.id)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <FiX />
                </button>
              </div>
              
              <p className="text-gray-600 mb-4 whitespace-pre-line">{note.content}</p>
              
              <div className="flex flex-wrap gap-2 mb-3">
                {note.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                    {tag}
                  </span>
                ))}
              </div>
              
              <div className="flex justify-between text-xs text-gray-500">
                <span>Created: {note.createdAt.toLocaleDateString()}</span>
                <span>Updated: {note.updatedAt.toLocaleDateString()}</span>
              </div>
              
              <button
                onClick={() => handleEditNote(note)}
                className="mt-3 w-full py-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Add note button */}
      <button
        onClick={handleAddNote}
        className="fixed bottom-6 right-6 bg-black text-white p-4 rounded-full shadow-lg hover:bg-gray-800 transition-colors"
      >
        <FiPlus size={24} />
      </button>
      
      {/* Note modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                  {currentNote ? 'Edit Note' : 'Add New Note'}
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                
                <div className="mb-4">
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                    Content
                  </label>
                  <textarea
                    id="content"
                    rows={5}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </div>
                
                <div className="mb-6">
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    id="tags"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="work, ideas, important"
                  />
                </div>
                
                <button
                  type="submit"
                  className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  {currentNote ? 'Update Note' : 'Save Note'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}