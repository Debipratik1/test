import Typography from "@mui/material/Typography";

import {fData} from "../../../utils/format-number";
import {RHFUploadAvatar} from "../../hook-form/rhf-upload";

import type {RHFUploadAvatarProps} from "../../hook-form/rhf-upload";

const AvatarUpload = ({...props}: RHFUploadAvatarProps) => (
  <RHFUploadAvatar
    maxSize={3145728}
    {...props}
    helperText={
      <Typography
        variant="caption"
        sx={{
          mt: 3,         
          mx: 'auto',
          display: 'block',
          textAlign: 'center',
          color: 'text.disabled',
        }}
      >
        Allowed *.jpeg, *.jpg, *.png, *.gif
        <br/> max size of {fData(3145728)}
      </Typography>
    }
  />
);

export default AvatarUpload;
