import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';

const UpdateProfileInputsContainer: React.FC = ({ children }) => <div>{children}</div>;

export default SortableContainer(UpdateProfileInputsContainer);
