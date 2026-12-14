import React from 'react';
import {Composition, Folder} from 'remotion';
import * as D from './demos';
import {promptPortalDuration, PromptPortalProps} from './ai-ui/PromptPortal/PromptPortal';

// 素材库总入口：`npx remotion studio` 打开后左侧按分类列出每个组件的演示。
// 文件夹名只能用英文字母、数字和 -（Remotion 的限制），中文说明见 README.md。
const W = 1920, H = 1080;

const promptDefaults: PromptPortalProps = {
	lines: ['圣诞快到了，要给外贸客户发祝福邮件。', 'GPT-6.3，帮我做棵高级圣诞树，拿出顶级审美。'],
	whiteOut: 0.6,
};

export const Root: React.FC = () => (
	<>
		<Folder name="ai-ui">
			<Composition
				id="PromptPortal"
				component={D.PromptPortalDemo}
				fps={60}
				width={W}
				height={H}
				durationInFrames={600}
				defaultProps={promptDefaults}
				calculateMetadata={({props}) => ({durationInFrames: Math.round((promptPortalDuration(props) + 1.2) * 60)})}
			/>
		</Folder>
		<Folder name="transitions">
			<Composition id="StarPortal" component={D.StarPortalDemo} fps={60} width={W} height={H} durationInFrames={Math.round(3.2 * 60)} />
			<Composition id="GlitchWipe" component={D.GlitchWipeDemo} fps={30} width={W} height={H} durationInFrames={60} />
		</Folder>
		<Folder name="text">
			<Composition id="GlitchText" component={D.GlitchTextDemo} fps={30} width={W} height={H} durationInFrames={60} />
		</Folder>
		<Folder name="ui">
			<Composition id="Chip" component={D.ChipDemo} fps={30} width={W} height={H} durationInFrames={60} />
		</Folder>
		<Folder name="backgrounds">
			<Composition id="DarkStage" component={D.DarkStageDemo} fps={30} width={W} height={H} durationInFrames={90} />
		</Folder>
		<Folder name="screen">
			<Composition id="RecWindow" component={D.RecWindowDemo} fps={30} width={W} height={H} durationInFrames={135} />
		</Folder>
		<Folder name="captions">
			<Composition id="PaperCaptions" component={D.PaperCaptionsDemo} fps={30} width={W} height={H} durationInFrames={120} />
		</Folder>
		<Folder name="chapter-cards">
			<Composition id="PaperChapterCard" component={D.PaperChapterCardDemo} fps={30} width={W} height={H} durationInFrames={66} />
			<Composition id="DarkChapterCard" component={D.DarkChapterCardDemo} fps={30} width={W} height={H} durationInFrames={69} />
		</Folder>
		<Folder name="illustrations">
			<Composition id="HandDrawn" component={D.HandDrawnDemo} fps={30} width={W} height={H} durationInFrames={120} />
		</Folder>
	</>
);
