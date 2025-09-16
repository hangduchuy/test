import { Avatar, Button } from 'antd';
import React, { useMemo, useState } from 'react';
import type { InputProps, ITabProps } from 'types/profile';
import { getDefaultAvatarUrl } from 'utils';
import * as Yup from 'yup';

import UploadAvatarModal from '../User/UploadAvatarModal';
import { GeneralIcon } from './styled';
import UpdateProfileFormTemplate from './UpdateProfileFormTemplate';

const formFields: InputProps[] = [
  { label: 'Last Name', name: 'lastName', sideFields: [{ label: 'First Name', name: 'firstName', size: 12 }] },
];

const SignInSchema = {
  firstName: Yup.string().required('Required'),
  lastName: Yup.string().required('Required'),
};

const GeneralInformation: React.FC<ITabProps> = ({
  user,
  refetchUserData,
  hideSaveButton,
  btnContainerQuerySelector,
  submitButtonLabel,
}) => {
  const [toggle, setToggle] = useState(false);
  const { smallAvatarURL, avatarURL: largeAvatarURL } = useMemo(() => {
    const lastName = user?.lastName || '';
    const firstName = user?.firstName || '';
    const defaultAvatar = getDefaultAvatarUrl(`${firstName} ${lastName}`);
    const tempAvatarURL = user?.avatar?.pipeFrom || defaultAvatar;
    const tempSmallAvatarURL = user?.avatar?.thumbnailPipeFrom || user?.avatar?.pipeFrom || defaultAvatar;

    return {
      avatarURL: tempAvatarURL,
      smallAvatarURL: tempSmallAvatarURL,
    };
  }, [user]);

  const [avatarURl, setAvatarURL] = useState(smallAvatarURL);

  const openUploadModal = () => {
    setToggle(true);
  };

  const closeUploadModal = () => {
    setToggle(false);
  };

  const onAvatarLoad = () => {
    setAvatarURL(largeAvatarURL);
  };

  return (
    // const [updateUser, { loading, error }] = useMutation(UPDATE_USER);
    <div className=''>
      <div className='gx-profile-image-container'>
        <Avatar size={150} src={avatarURl} />
        <img style={{ display: 'none' }} src={largeAvatarURL} onLoad={onAvatarLoad} alt='hidden' />
        <Button
          className='upload-button'
          onClick={openUploadModal}
          icon={<GeneralIcon className='icon icon-upload' size='15px' />}>
          Upload
        </Button>
      </div>
      <UpdateProfileFormTemplate
        refetchUserData={refetchUserData}
        hideSaveButton={hideSaveButton}
        validation={SignInSchema}
        name='generalInformation'
        userData={user}
        initialFields={formFields}
        submitButtonLabel={submitButtonLabel}
        btnContainerQuerySelector={btnContainerQuerySelector}
      />
      <UploadAvatarModal visible={toggle} onCloseModal={closeUploadModal} />
    </div>
  );
};
export default GeneralInformation;
