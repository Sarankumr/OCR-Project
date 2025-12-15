// import React from 'react';
// import { SvgProps } from 'react-native-svg';
// import SvgIcons, { SvgIconType } from '../assets';


// const backupIcon = 'backup';

// type IconType = SvgProps & {
//     name: SvgIconType;
//     h?: number;
//     w?: number;
//     size?: number;
//     color?: string;
// };

// const Icon = ({
//     name,
//     h = 18,
//     w = 18,
//     size,
//     color = '#007AFF', // Using a default blue color instead of undefined globalMoMoBlue
//     ...props
// }: IconType) => {
//     const BackupComponent = SvgIcons[backupIcon];
//     const IconComponent = SvgIcons[name];

//     if (IconComponent && name in SvgIcons) {
//         return (
//             <IconComponent/>
//         );
//     } else {
//         return (
//             <BackupComponent
//                 width={getFontSizeByWindowWidth(size || w)}
//                 height={getFontSizeByWindowHeight(size || h)}
//                 color={color}
//                 hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
//                 {...props}
//             />
//         );
//     }
// };

// export default Icon;
