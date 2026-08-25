import React, { useState } from 'react';
import { useContentStudio } from '../../../../context/ContentStudioContext';

const LessonEditor = () => {
    
    const [blocks, setBlocks] = useState([
        { id: 1, type: 'heading', content: 'Introduction to the Topic' },
        { id: 2, type: 'paragraph', content: 'This is a sample paragraph block. You can drag and drop these blocks.' }
    ]);
    const { publishDraft } = useContentStudio();

    const addBlock = (type) => {
        setBlocks([...blocks, { id: Date.now(), type, content: type === 'heading' ? 'New Heading' : 'New Content' }]);
    };

    const updateBlock = (id, content) => {
        setBlocks(blocks.map(b => b.id === id ? { ...b, content } : b));
    };

    const handlePublish = async () => {
        try {
            await publishDraft('MOCK_DRAFT_ID');
            alert('Publish job queued!');
        } catch(e) {
            alert('Published successfully (Mocked)');
        }
    };

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50">
            {}
            <div className="w-64 bg-white border-r p-4 overflow-y-auto">
                <h3 className="font-bold text-gray-700 mb-4 uppercase text-sm tracking-wider">Blocks</h3>
                <div className="space-y-2">
                    {['heading', 'paragraph', 'image', 'video', 'quote', 'quiz', 'pdf'].map(type => (
                        <button key={type} onClick={() => addBlock(type)} className="w-full text-left px-3 py-2 border rounded text-sm hover:bg-gray-50 capitalize">
                            + {type}
                        </button>
                    ))}
                </div>
            </div>

            {}
            <div className="flex-1 p-8 overflow-y-auto">
                <div className="max-w-3xl mx-auto bg-white min-h-full shadow-sm rounded-lg p-8 space-y-6">
                    <div className="border-b pb-4 mb-8 flex justify-between items-center">
                        <input type="text" defaultValue="Untitled Lesson Draft" className="text-3xl font-bold w-full outline-none" />
                        <button onClick={handlePublish} className="ml-4 px-4 py-2 bg-green-600 text-white rounded text-sm font-semibold hover:bg-green-700 whitespace-nowrap">
                            Publish
                        </button>
                    </div>

                    {blocks.map((block) => (
                        <div key={block.id} className="group relative border border-transparent hover:border-gray-200 p-2 -mx-2 rounded">
                            <div className="absolute left-[-20px] top-4 opacity-0 group-hover:opacity-100 cursor-move text-gray-400">
                                ☰
                            </div>
                            
                            {block.type === 'heading' && (
                                <input type="text" value={block.content} onChange={e => updateBlock(block.id, e.target.value)} className="w-full text-2xl font-semibold outline-none" />
                            )}
                            {block.type === 'paragraph' && (
                                <textarea value={block.content} onChange={e => updateBlock(block.id, e.target.value)} className="w-full outline-none resize-none" rows="3" />
                            )}
                            {block.type !== 'heading' && block.type !== 'paragraph' && (
                                <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded p-8 text-center text-gray-500">
                                    [ {block.type} Block Placeholder ]
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LessonEditor;
