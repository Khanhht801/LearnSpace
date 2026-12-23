// Traced in the original 1254 × 1254 mascot.png coordinate system.
// These outlines are also the UV projection and occlusion-mask boundaries.
export const REFERENCE_SIZE = 1254;
export const REFERENCE_SCALE = 0.004;
export const REFERENCE_ORIGIN = [640, 1168];

// Outer contours measured from mascot.png alpha > 0.5; source pixels.
export const REFERENCE_OUTLINES = [
  'M490 24 L533 25 L576 38 L617 64 L653 106 L666 101 L685 101 L708 112 L727 138 L734 165 L732 207 L721 239 L766 254 L816 282 L868 327 L903 370 L948 449 L963 488 L969 520 L969 552 L960 589 L943 620 L923 643 L931 648 L936 660 L1000 621 L1032 606 L1070 594 L1094 594 L1107 599 L1120 617 L1120 635 L1111 655 L1146 664 L1158 674 L1164 687 L1164 702 L1157 718 L1142 732 L1126 740 L1127 751 L1122 763 L1099 779 L1060 787 L1025 804 L979 817 L933 823 L887 823 L888 875 L874 925 L851 962 L813 997 L857 1069 L915 1076 L940 1087 L954 1100 L962 1114 L963 1133 L952 1148 L929 1152 L921 1159 L908 1162 L871 1156 L862 1164 L848 1167 L824 1166 L759 1153 L741 1144 L733 1129 L735 1110 L745 1094 L703 1041 L642 1049 L589 1049 L513 1040 L468 1095 L478 1121 L474 1144 L466 1153 L439 1168 L410 1171 L402 1168 L394 1158 L380 1166 L358 1171 L340 1169 L327 1157 L311 1162 L291 1161 L282 1157 L273 1145 L272 1129 L278 1112 L297 1094 L313 1086 L359 1074 L413 994 L408 991 L394 1006 L368 1021 L339 1029 L282 1031 L230 1024 L196 1013 L169 997 L157 983 L151 967 L130 953 L119 924 L121 886 L134 841 L129 832 L129 817 L147 777 L156 746 L184 703 L206 683 L224 673 L175 629 L155 599 L152 576 L164 561 L146 544 L128 513 L123 494 L125 468 L130 458 L144 449 L160 449 L172 454 L163 428 L164 405 L174 386 L197 372 L220 371 L246 379 L269 392 L309 427 L326 390 L356 348 L314 339 L287 319 L276 300 L272 283 L272 264 L279 239 L294 215 L310 199 L340 180 L374 170 L421 170 L403 149 L394 128 L396 87 L409 64 L427 47 L450 34 Z',
  'M906 111 L922 113 L933 122 L937 132 L936 145 L871 241 L866 244 L851 242 L845 236 L844 221 L888 122 Z',
  'M990 170 L1004 172 L1017 183 L1020 202 L1016 211 L924 278 L920 281 L903 278 L897 267 L900 255 L978 175 Z',
  'M1026 268 L1040 271 L1049 281 L1050 300 L1041 312 L954 336 L942 337 L932 330 L930 317 L936 307 Z',
  'M172 342 L187 343 L189 353 L164 360 L135 377 L113 403 L104 425 L101 429 L94 429 L90 418 L98 396 L113 374 L136 355 Z',
  'M153 315 L173 316 L177 325 L174 329 L147 333 L121 346 L105 359 L91 380 L85 387 L77 386 L74 381 L75 373 L90 349 L115 328 Z',
];

export const REFERENCE_PARTS = [
  { id: 'backpack', rig: 'body', z: -0.22, depth: 0.36, color: '#df2012', path: 'M164 741 C166 694 211 651 291 632 C337 627 374 652 396 703 L430 878 C455 963 400 1024 327 1034 C223 1045 128 1011 115 953 C104 905 113 800 164 741 Z' },
  { id: 'foot-left', rig: 'foot-left', z: -0.09, depth: 0.23, color: '#fca80b', path: 'M404 1004 C439 1032 474 1048 493 1041 L445 1090 C463 1100 481 1121 475 1144 C468 1168 439 1177 413 1167 C396 1180 374 1176 359 1170 C342 1177 318 1177 304 1166 C285 1168 269 1155 271 1139 C275 1104 305 1080 354 1071 Z' },
  { id: 'foot-right', rig: 'foot-right', z: -0.09, depth: 0.23, color: '#fca80b', path: 'M739 1020 L815 1008 C830 1044 846 1073 864 1081 C919 1076 963 1096 966 1129 C966 1152 948 1166 929 1164 C915 1175 898 1175 880 1167 C861 1178 842 1171 830 1167 C807 1171 774 1166 757 1159 C729 1153 726 1134 735 1114 L768 1083 Z' },
  { id: 'body', rig: 'body', z: 0, depth: 0.65, roundness: 0.3, color: '#fdca2e', path: 'M400 645 C535 660 762 676 887 673 C925 771 919 925 850 993 C777 1060 516 1065 417 997 C344 942 343 829 374 730 C383 692 388 665 400 645 Z' },
  { id: 'extended-wing', rig: 'right-wing', z: 0.12, depth: 0.19, color: '#ffda4c', path: 'M885 813 C879 766 901 705 942 673 C985 645 1042 587 1085 596 C1120 599 1129 619 1111 643 C1145 652 1179 653 1170 682 C1171 699 1149 714 1133 716 C1169 740 1117 783 1074 799 C1004 831 939 831 885 813 Z' },
  { id: 'head', rig: 'head', z: 0.06, depth: 0.86, roundness: 0.4, color: '#ffdf65', path: 'M351 391 C410 300 512 243 623 244 C714 228 841 276 904 371 C952 442 978 515 975 565 C971 604 945 641 913 664 C753 713 547 699 429 635 C350 582 315 469 351 391 Z' },
  { id: 'comb-small-lobe', rig: 'head', z: 0.3, depth: 0.18, color: '#ef2118', path: 'M686 277 C708 231 741 189 736 147 C732 107 703 91 679 103 C651 108 644 130 649 160 C665 194 679 245 686 277 Z' },
  { id: 'comb-swept-lobe', rig: 'head', z: 0.35, depth: 0.25, color: '#f51d18', path: 'M590 249 C500 267 390 375 311 336 C264 316 259 272 277 234 C307 179 368 159 425 169 C495 170 557 207 590 249 Z' },
  { id: 'comb-crown-lobe', rig: 'head', z: 0.44, depth: 0.27, color: '#f51d18', path: 'M685 280 C647 268 603 250 551 218 C471 179 383 129 394 84 C397 33 443 11 489 21 C590 26 650 111 679 181 C697 225 700 260 685 280 Z' },
  { id: 'waving-wing', rig: 'left-wing', z: 0.45, depth: 0.2, color: '#ffe36e', path: 'M413 769 C318 734 221 668 177 617 C147 591 145 559 153 540 C122 518 112 486 122 464 C132 441 154 442 178 458 C148 420 155 388 172 378 C199 357 244 390 280 433 C343 510 391 594 413 662 C430 707 428 746 413 769 Z' },
  { id: 'backpack-pocket', rig: 'body', z: 0.43, depth: 0.09, color: '#e92013', path: 'M140 760 C170 735 273 750 307 775 L287 942 C275 984 249 990 182 973 C131 966 115 930 124 884 Z' },
  { id: 'backpack-flap', rig: 'body', z: 0.56, depth: 0.055, color: '#f02b1e', path: 'M141 762 C165 739 237 744 283 761 C310 775 309 807 290 826 C271 851 221 848 177 837 C128 827 119 800 141 762 Z' },
  { id: 'toe-left-1', rig: 'foot-left', z: 0.25, depth: 0.13, color: '#ffb61b', path: 'M303 1089 C333 1072 366 1089 359 1113 C359 1141 340 1173 310 1170 C283 1174 268 1156 272 1137 C275 1115 284 1101 303 1089 Z' },
  { id: 'toe-left-2', rig: 'foot-left', z: 0.28, depth: 0.14, color: '#ffb61b', path: 'M369 1092 C396 1085 423 1107 416 1133 C410 1168 385 1184 359 1172 C337 1162 350 1116 369 1092 Z' },
  { id: 'toe-left-3', rig: 'foot-left', z: 0.25, depth: 0.13, color: '#ffb61b', path: 'M428 1094 C452 1095 472 1117 474 1138 C477 1163 450 1179 422 1168 C401 1159 408 1112 428 1094 Z' },
  { id: 'toe-right-1', rig: 'foot-right', z: 0.28, depth: 0.14, color: '#ffb61b', path: 'M773 1086 C806 1075 840 1103 853 1130 C863 1155 847 1175 819 1167 C787 1167 753 1163 736 1144 C726 1121 746 1097 773 1086 Z' },
  { id: 'toe-right-2', rig: 'foot-right', z: 0.25, depth: 0.13, color: '#ffb61b', path: 'M838 1089 C870 1075 915 1097 928 1129 C942 1155 918 1178 892 1168 C869 1171 857 1143 838 1089 Z' },
  { id: 'toe-right-3', rig: 'foot-right', z: 0.22, depth: 0.12, color: '#ffb61b', path: 'M886 1082 C930 1080 964 1103 966 1129 C970 1155 948 1168 930 1163 C920 1132 911 1108 886 1082 Z' },
  { id: 'bandana', rig: 'body', z: 1.04, depth: 0.075, color: '#ec0f16', path: 'M414 610 C520 670 721 705 891 659 C922 650 920 680 894 707 C839 771 779 834 709 885 C690 900 677 893 659 883 C559 825 483 751 436 676 C419 650 410 627 414 610 Z' },
  { id: 'shoulder-strap', rig: 'body', z: 1.15, depth: 0.075, color: '#e91b19', path: 'M405 604 C452 605 486 650 496 699 C518 816 429 901 336 930 C313 940 307 917 313 884 C366 851 420 799 431 737 C446 672 429 644 405 604 Z' },
  { id: 'mouth', rig: 'head', z: 1.02, depth: 0.06, color: '#730b02', path: 'M626 479 C650 468 726 447 770 463 C772 511 754 579 713 590 C674 601 645 550 626 479 Z' },
  { id: 'tongue', rig: 'head', z: 1.09, depth: 0.045, color: '#fc6e67', path: 'M654 520 C660 498 698 499 720 520 C746 548 734 572 719 579 C695 585 665 555 654 520 Z' },
  { id: 'beak-lower-rim', rig: 'head', z: 1.12, depth: 0.055, color: '#fba408', path: 'M617 474 C625 532 653 592 697 600 C743 614 776 549 778 464 L756 460 C752 517 731 574 703 579 C674 579 649 525 642 476 Z' },
  { id: 'upper-beak', rig: 'head', z: 1.17, depth: 0.24, color: '#ffb315', path: 'M616 476 C635 456 654 419 682 407 C727 390 769 420 783 443 C791 462 776 469 766 464 C744 450 707 464 678 475 C648 488 625 489 616 476 Z' },
  { id: 'eye-left', rig: 'eye-left', z: 0, depth: 0.022, color: '#321006', path: 'M462 486 C450 467 454 429 474 401 C500 366 537 369 567 393 C591 414 603 456 598 484 C556 466 509 477 462 486 Z' },
  { id: 'eye-right', rig: 'eye-right', z: 0, depth: 0.022, color: '#321006', path: 'M771 459 C761 431 768 393 785 373 C815 345 842 358 862 384 C879 408 886 438 879 457 C844 440 809 443 771 459 Z' },
  { id: 'greeting-ray-1', rig: 'body', z: -0.05, depth: 0.04, color: '#ffc600', path: 'M842 212 L887 126 C901 97 943 109 938 139 L882 234 C868 259 832 244 842 212 Z' },
  { id: 'greeting-ray-2', rig: 'body', z: -0.05, depth: 0.04, color: '#ffc600', path: 'M901 242 L981 174 C1005 155 1037 183 1019 207 L940 277 C918 296 883 265 901 242 Z' },
  { id: 'greeting-ray-3', rig: 'body', z: -0.05, depth: 0.04, color: '#ffc600', path: 'M939 299 L1011 271 C1041 257 1067 292 1042 313 L959 339 C932 347 914 314 939 299 Z' },
  { id: 'wave-arc-outer', rig: 'body', z: -0.05, depth: 0.02, color: '#ffc600', path: 'M65 375 C77 337 123 309 167 309 C180 308 182 323 169 326 C128 330 94 350 80 382 C76 391 61 387 65 375 Z' },
  { id: 'wave-arc-inner', rig: 'body', z: -0.05, depth: 0.02, color: '#ffc600', path: 'M84 415 C95 378 128 346 172 335 C184 331 191 346 178 351 C140 365 113 389 100 423 C96 436 78 428 84 415 Z' },
];

// Which source pixels are actually visible on each part. Hidden areas get
// the part's base material, so rotating never reveals a second painted face.
export const REFERENCE_OCCLUDERS = {
  backpack: ['body', 'waving-wing', 'shoulder-strap', 'backpack-pocket', 'backpack-flap'],
  'backpack-pocket': ['backpack-flap', 'shoulder-strap', 'body'],
  'backpack-flap': ['shoulder-strap', 'body'],
  body: ['head', 'bandana', 'shoulder-strap', 'waving-wing', 'extended-wing'],
  head: ['comb-small-lobe', 'comb-swept-lobe', 'comb-crown-lobe', 'waving-wing', 'bandana', 'shoulder-strap', 'mouth', 'upper-beak', 'beak-lower-rim', 'eye-left', 'eye-right'],
  'comb-small-lobe': ['comb-crown-lobe', 'comb-swept-lobe'],
  'comb-swept-lobe': ['comb-crown-lobe'],
  'waving-wing': ['shoulder-strap', 'bandana'],
  'extended-wing': ['body', 'head'],
  bandana: ['shoulder-strap'],
  mouth: ['tongue', 'beak-lower-rim', 'upper-beak'],
  tongue: ['upper-beak', 'beak-lower-rim'],
  'foot-left': ['body', 'toe-left-1', 'toe-left-2', 'toe-left-3'],
  'foot-right': ['body', 'toe-right-1', 'toe-right-2', 'toe-right-3'],
};
