import 'react-quill/dist/quill.snow.css';

import React from 'react';
import ReactQuill from 'react-quill';

import type { ICommonInputProps } from './types';

const modules = {
  toolbar: [
    [{ header: [1, 2, false] }],
    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
    [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
    // ['link', 'image'],
    ['clean'],
  ],
};

const formats = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'blockquote',
  'list',
  'bullet',
  'indent',
  // 'link',
  // 'image',
];

const TextEditor: React.FC<ICommonInputProps> = ({ placeholder, defaultValue, onChange, value }) => (
  <ReactQuill
    theme='snow'
    onChange={onChange}
    value={value}
    placeholder={placeholder}
    defaultValue={defaultValue === undefined ? undefined : defaultValue}
    modules={modules}
    formats={formats}
    style={{ height: 120, width: '100%', marginBottom: 40 }}
  />
);
export default React.memo(TextEditor);
