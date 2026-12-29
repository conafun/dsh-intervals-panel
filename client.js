window.__ModuleLoader__.load({
  id: '@local/intervalssync-panel',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback } = React;

    const NS = 'intervalssync';
    const API_PREFIX = 'intervalssync-api';

    const ZH = {
      panel: '训练与教练',
      brandTitle: 'Intervals Sync',
      brandSubtitle: 'iGPSPORT ↔ intervals.icu 训练同步与 AI 骑行教练',
      allConnected: '两个账号已连接',
      notAllConnected: '连接两个账号后开始同步',
      syncAll: '全部同步',
      sectionAccounts: '账号连接',
      sectionActions: '同步操作',
      igpsportName: 'iGPSPORT',
      igpsportDesc: '登录 iGPSPORT，拉取骑行记录与 FIT 文件。国际版使用邮箱，中国区可使用手机号。',
      intervalsName: 'intervals.icu',
      intervalsDesc: '使用 intervals.icu API Key 连接训练分析平台，读取活动、训练计划与运动设置。',
      statusConnected: '已连接',
      statusDisconnected: '未连接',
      connect: '连接账号',
      connecting: '正在连接…',
      disconnect: '断开连接',
      accountLabel: '账号',
      accountPlaceholder: '邮箱或手机号',
      passwordLabel: '密码',
      passwordPlaceholder: 'iGPSPORT 密码',
      regionLabel: '账号区域',
      regionIntl: '国际版',
      regionChina: '中国区',
      apiKeyLabel: 'API Key',
      apiKeyPlaceholder: '粘贴 intervals.icu API Key',
      getApiKey: '获取 API Key',
      showSecret: '显示密码',
      hideSecret: '隐藏密码',
      connectHint: '凭据只保存在本机 DSH 凭据存储中，不会显示在配置文件里。',
      apiKeyHint: '在 intervals.icu → Settings → Developer 中创建 API Key。',
      apiKeySaved: 'API Key 已保存',
      fillRequired: '请填写必填项。',
      connectFailed: '连接失败',
      actionsHint: '连接两个账号后，可选择下面的同步操作。',
      lockedHint: '请先连接 iGPSPORT 与 intervals.icu。',
      job_sync: '同步活动',
      job_workouts: '上传资料库课程',
      job_zones: '同步阈值与区间',
      job_all: '一键同步',
      job_courses: '同步课程到 iGPSPORT',
      cardActivitiesTitle: '同步骑行活动',
      cardActivitiesDesc: '从 iGPSPORT 下载最近的原始 FIT 文件并上传到 intervals.icu，自动跳过已上传记录。',
      recentActivities: '最近活动数',
      activityTypeLabel: '同步后设置运动类型',
      keepOriginal: '保持原样',
      forceActivities: '强制重新上传',
      forceActivitiesHint: '忽略已同步记录，再次处理所选活动',
      startActivities: '开始同步',
      cardWorkoutsTitle: '上传资料库课程',
      cardWorkoutsDesc: '把 intervals.icu 资料库中所选文件夹的结构化骑行课程发送到 iGPSPORT 的「我的课程」。',
      workoutFolder: '资料库文件夹',
      workoutFolderPlaceholder: '请选择资料库文件夹',
      workoutFolderLoading: '正在读取资料库文件夹…',
      workoutFolderEmpty: '资料库中没有文件夹',
      workoutFolderLoadFailed: '读取资料库文件夹失败',
      workoutFolderRefresh: '刷新资料库文件夹',
      workoutFolderRequired: '请先选择一个 intervals.icu 资料库文件夹。',
      workoutFolderCount: '（{n} 个可上传课程）',
      workoutFolderNote: '只上传所选文件夹里的结构化骑行课程；力量训练和其他类型会跳过。',
      forceWorkouts: '强制重新上传',
      forceWorkoutsHint: '按已记录的训练 ID 覆盖 iGPSPORT 里已同步的课程',
      startWorkouts: '上传到我的课程',
      cardZonesTitle: '同步阈值与区间',
      cardZonesDesc: '将 intervals.icu 的 FTP、LTHR、最大心率、体重与功率/心率区间写入 iGPSPORT 个人资料。',
      sportLabel: '运动设置',
      zonesNote: '会覆盖 iGPSPORT 个人资料中对应的阈值与区间。',
      startZones: '同步到 iGPSPORT',
      running: '执行中',
      succeeded: '已完成',
      failed: '失败',
      jobFailed: '未完全成功',
      statUploaded: '已上传',
      statLinked: '已关联',
      statSkipped: '已跳过',
      statFailed: '失败',
      statDownloaded: '已下载',
      statNoSteps: '无步骤',
      thresholdFtp: 'FTP',
      thresholdLthr: 'LTHR',
      thresholdMhr: '最大心率',
      thresholdWeight: '体重 (kg)',
      powerZones: '功率区间',
      hrZones: '心率区间',
      logTitle: '执行日志',
      historyTitle: '最近同步',
      dismiss: '关闭',
      loading: '正在加载…',
      retry: '重试',
      loadFailed: '加载状态失败',
      jobLost: '同步任务已丢失（Host 可能已重启），请重新发起。',
      footerNote: '凭据保存在本机 DSH 凭据存储中，不会写入配置文件。数据通过非官方接口同步，请合理控制同步频率。',
      type_Ride: '公路骑行',
      type_MountainBikeRide: '山地骑行',
      type_GravelRide: '砾石路骑行',
      type_VirtualRide: '虚拟骑行',
      type_EBikeRide: '电助力骑行',
      type_EMountainBikeRide: '电助力山地骑行',
      type_TrackRide: '场地骑行',
      type_Cyclocross: '公路越野',
      type_Handcycle: '手摇车骑行',
      type_Velomobile: '人力车',
      sport_Ride: '骑行（Ride）',
      sport_MountainBikeRide: '山地骑行',
      sport_GravelRide: '砾石路骑行',
      sport_VirtualRide: '虚拟骑行',
      sport_Run: '跑步（Run）',
      sport_Swim: '游泳（Swim）',
      tabSync: '训练同步',
      tabCoach: 'AI 教练',
      coachStatusOk: 'intervals.icu 已连接',
      coachStatusOff: '请先连接 intervals.icu',
      coachIntroTitle: '你的 AI 公路车教练',
      coachIntroDesc: '综合 intervals.icu 最近 1–2 周（可调）的骑行与力量训练数据，给出训练、恢复与力量训练建议。所有分析都基于你在 intervals.icu 上已有的数据。',
      coachDaysOption: '分析最近 {n} 天',
      coachHorizonOption: '计划未来 {n} 天',
      coachDaysLabel: '分析数据范围',
      coachHorizonLabel: '计划周期',
      coachNotesLabel: '补充信息（可选）',
      coachNotesPlaceholder: '例如：每周可训练时间、哪些天没空、健身房或居家器械、目标赛事、伤病或近期疲劳……',
      coachActionAnalysisTitle: '综合分析',
      coachActionAnalysisDesc: '评估负荷、强度、恢复和力量训练，找出最值得改进的 3–5 件事',
      coachActionTrainingTitle: '训练计划',
      coachActionTrainingDesc: '按天安排未来骑行训练、力量训练与恢复，给出可执行的强度',
      coachActionStrengthTitle: '力量训练计划',
      coachActionStrengthDesc: '公路车专项力量：动作、组次、强度、进阶以及和骑行课的搭配',
      coachActionRecoveryTitle: '恢复建议',
      coachActionRecoveryDesc: '判断当前恢复状态，安排今天、48–72 小时和下一周的训练负荷',
      coachAskLabel: '直接问教练',
      coachAskPlaceholder: '例如：我下周三有比赛，这周该怎么调整？或者：怎样在不掉功率的情况下减脂？',
      coachAskButton: '问问教练',
      coachNeedQuestion: '请输入要问教练的问题。',
      coachGenerating: 'AI 教练正在读取 intervals.icu 数据并思考…',
      coachThinking: '教练正在思考…',
      coachFailed: '生成教练建议失败',
      coachEmpty: '还没有快速分析报告',
      coachEmptyDesc: '选择上面的一个方向生成报告；日常追问请在上面的「直接问教练」对话框里进行。',
      coachHistoryTitle: '历史建议',
      coachModeQuestion: '教练问答',
      coachWindowDays: '最近 {n} 天',
      coachActivityCount: '{n} 条活动',
      coachPowerOk: '检测到功率数据',
      coachPowerMissing: '未检测到功率计数据',
      coachWellnessOk: '包含部分健康/恢复数据',
      coachWellnessMissing: '缺少 HRV/睡眠等恢复数据',
      coachDisclaimer: 'AI 教练建议仅供训练参考，不能替代医生或专业教练。如有疼痛、伤病或疾病，请先咨询专业人士。',
      coachModelTitle: '教练模型',
      coachModelSummaryDsh: 'DSH 默认模型',
      coachModelSummaryApi: '自定义 API 模型',
      coachModelSummaryKeyMissing: '未设置 API Key',
      coachModelConfigure: '设置模型',
      coachModelClose: '收起',
      coachModelSourceLabel: '模型来源',
      coachModelSourceDsh: 'DSH 默认模型',
      coachModelSourceApi: '自定义 API',
      coachModelDshHint: '使用当前 Harness 配置的默认模型，无需填写 API Key。',
      coachModelBaseUrlLabel: 'API Base URL',
      coachModelBaseUrlHint: '小米 MiMo 官方地址：https://api.xiaomimimo.com/v1；Token Plan 地址：https://token-plan-cn.xiaomimimo.com/v1（以订阅页为准）。其他 OpenAI 兼容 API 填入对应的 /v1 地址。',
      coachModelModelLabel: '模型名称',
      coachModelModelPlaceholder: '例如 mimo-v2.6-pro',
      coachModelKeyLabel: 'API Key',
      coachModelKeyPlaceholder: 'sk-... 或 tp-...',
      coachModelKeySavedPlaceholder: '已保存，留空保持不变',
      coachModelKeyHint: 'API Key 只保存在本机 DSH 凭据存储中，不会显示。留空表示沿用已保存的 Key。',
      coachModelGetKey: '获取 MiMo API Key',
      coachModelSave: '保存模型设置',
      coachModelSaving: '正在保存…',
      coachModelSaved: '模型设置已保存',
      coachModelCancel: '取消',
      coachModelSaveFailed: '保存模型设置失败',
      coachModelInvalidUrl: '请填写以 http:// 或 https:// 开头的 API 地址。',
      coachModelRequiredModel: '请填写模型名称。',
      coachModelRequiredKey: '请填写 API Key。',
      coachChatHint: '教练会记住本对话的上下文。Enter 发送，Shift+Enter 换行。',
      coachChatNew: '新对话',
      coachChatResetTitle: '清空当前对话上下文',
      coachChatEmptyTitle: '开始一段教练对话',
      coachChatEmptyDesc: '例如：根据我最近 14 天的数据，明天应该怎么练？',
      coachQuickActionsLabel: '快捷生成',
      coachSyncButton: '同步到日历',
      coachSyncButtonTitle: '把这条回答里的训练安排同步到 intervals.icu 日历',
      coachSyncBarText: '回答已生成。可以把这条回答里的训练安排预览并同步到 intervals.icu 日历。',
      coachPlanTitle: '同步到 intervals.icu 日历',
      coachPlanIntro: 'AI 从这条回答中提取了以下训练安排。写入前可以修改日期、开始时间、类型、时长、名称和内容；确认后才会写入 intervals.icu 日历。同一条回答再次同步会更新同一批训练。',
      coachPlanLoading: 'AI 正在识别训练安排…',
      coachPlanEmpty: '没有识别到写明具体日期的训练安排。可以让教练给出逐日计划后再试。',
      coachPlanConfirm: '确认写入 {n} 条',
      coachPlanCancel: '取消',
      coachPlanCloseDone: '完成',
      coachPlanSyncing: '正在写入 intervals.icu 日历…',
      coachPlanDone: '已写入 {n} 条训练到 intervals.icu 日历。',
      coachPlanDurationMin: '{n} 分钟',
      coachPlanStructuredNote: '包含结构化骑行步骤，intervals.icu 会生成对应的训练结构；修改时长或内容后会改为普通文本安排。',
      coachPlanDateLabel: '日期',
      coachPlanTimeLabel: '开始时间',
      coachPlanTypeLabel: '类型',
      coachPlanDurationLabel: '时长（分钟）',
      coachPlanNameLabel: '名称',
      coachPlanContentLabel: '内容',
      coachPlanInvalidDate: '请把日期设在今天起 365 天内。',
      coachPlanInvalidName: '请填写训练名称。',
      coachPlanInvalidDuration: '时长必须是 1–600 分钟，或留空。',
    };

    const EN = {
      panel: 'Training & coach',
      brandTitle: 'Intervals Sync',
      brandSubtitle: 'Sync training and coach with iGPSPORT and intervals.icu',
      allConnected: 'Both accounts connected',
      notAllConnected: 'Connect both accounts to start syncing',
      syncAll: 'Sync all',
      sectionAccounts: 'Accounts',
      sectionActions: 'Sync actions',
      igpsportName: 'iGPSPORT',
      igpsportDesc: 'Sign in to iGPSPORT to fetch rides and original FIT files. International accounts use email; China accounts can use a phone number.',
      intervalsName: 'intervals.icu',
      intervalsDesc: 'Connect with an intervals.icu API key to read activities, planned workouts, and sport settings.',
      statusConnected: 'Connected',
      statusDisconnected: 'Not connected',
      connect: 'Connect',
      connecting: 'Connecting…',
      disconnect: 'Disconnect',
      accountLabel: 'Account',
      accountPlaceholder: 'Email or phone number',
      passwordLabel: 'Password',
      passwordPlaceholder: 'iGPSPORT password',
      regionLabel: 'Account region',
      regionIntl: 'International',
      regionChina: 'China',
      apiKeyLabel: 'API key',
      apiKeyPlaceholder: 'Paste your intervals.icu API key',
      getApiKey: 'Get API key',
      showSecret: 'Show secret',
      hideSecret: 'Hide secret',
      connectHint: 'Credentials are stored only in the local DSH credential store and never appear in configuration files.',
      apiKeyHint: 'Create an API key in intervals.icu → Settings → Developer.',
      apiKeySaved: 'API key saved',
      fillRequired: 'Fill in the required fields.',
      connectFailed: 'Connection failed',
      actionsHint: 'Connect both accounts, then choose what to sync below.',
      lockedHint: 'Connect iGPSPORT and intervals.icu first.',
      job_sync: 'Sync activities',
      job_workouts: 'Upload library workouts',
      job_zones: 'Sync thresholds & zones',
      job_all: 'Sync all',
      job_courses: 'Sync courses to iGPSPORT',
      cardActivitiesTitle: 'Sync rides',
      cardActivitiesDesc: 'Download recent original FIT files from iGPSPORT and upload them to intervals.icu, skipping rides already there.',
      recentActivities: 'Recent activities',
      activityTypeLabel: 'Set activity type after upload',
      keepOriginal: 'Keep as uploaded',
      forceActivities: 'Force re-upload',
      forceActivitiesHint: 'Ignore existing sync records and process the selected rides again',
      startActivities: 'Start sync',
      cardWorkoutsTitle: 'Upload library workouts',
      cardWorkoutsDesc: 'Send structured cycling workouts from the selected folder in your intervals.icu library to iGPSPORT custom workouts.',
      workoutFolder: 'Library folder',
      workoutFolderPlaceholder: 'Select a library folder',
      workoutFolderLoading: 'Loading library folders…',
      workoutFolderEmpty: 'No folders in the workout library',
      workoutFolderLoadFailed: 'Could not load library folders',
      workoutFolderRefresh: 'Refresh library folders',
      workoutFolderRequired: 'Select an intervals.icu workout-library folder first.',
      workoutFolderCount: ' ({n} uploadable)',
      workoutFolderNote: 'Only structured cycling workouts in the selected folder are uploaded; strength and other types are skipped.',
      forceWorkouts: 'Force re-upload',
      forceWorkoutsHint: 'Overwrite synced workouts using their recorded iGPSPORT workout ID',
      startWorkouts: 'Upload to my workouts',
      cardZonesTitle: 'Sync thresholds & zones',
      cardZonesDesc: 'Push FTP, LTHR, max HR, weight, and power/HR zones from intervals.icu into the iGPSPORT profile.',
      sportLabel: 'Sport settings',
      zonesNote: 'Overwrites the matching thresholds and zones in your iGPSPORT profile.',
      startZones: 'Sync to iGPSPORT',
      running: 'Running',
      succeeded: 'Done',
      failed: 'Failed',
      jobFailed: 'Finished with issues',
      statUploaded: 'Uploaded',
      statLinked: 'Linked',
      statSkipped: 'Skipped',
      statFailed: 'Failed',
      statDownloaded: 'Downloaded',
      statNoSteps: 'No steps',
      thresholdFtp: 'FTP',
      thresholdLthr: 'LTHR',
      thresholdMhr: 'Max HR',
      thresholdWeight: 'Weight (kg)',
      powerZones: 'Power zones',
      hrZones: 'HR zones',
      logTitle: 'Activity log',
      historyTitle: 'Recent syncs',
      dismiss: 'Dismiss',
      loading: 'Loading…',
      retry: 'Retry',
      loadFailed: 'Could not load state',
      jobLost: 'The sync job is no longer available (the Host may have restarted). Please start it again.',
      footerNote: 'Credentials live in the local DSH credential store and are never written to configuration. Syncing uses unofficial APIs; keep the frequency reasonable.',
      type_Ride: 'Road ride',
      type_MountainBikeRide: 'Mountain bike ride',
      type_GravelRide: 'Gravel ride',
      type_VirtualRide: 'Virtual ride',
      type_EBikeRide: 'E-bike ride',
      type_EMountainBikeRide: 'E-MTB ride',
      type_TrackRide: 'Track ride',
      type_Cyclocross: 'Cyclocross',
      type_Handcycle: 'Handcycle',
      type_Velomobile: 'Velomobile',
      sport_Ride: 'Cycling (Ride)',
      sport_MountainBikeRide: 'Mountain bike',
      sport_GravelRide: 'Gravel',
      sport_VirtualRide: 'Virtual ride',
      sport_Run: 'Running (Run)',
      sport_Swim: 'Swimming (Swim)',
      tabSync: 'Sync',
      tabCoach: 'AI coach',
      coachStatusOk: 'intervals.icu connected',
      coachStatusOff: 'Connect intervals.icu first',
      coachIntroTitle: 'Your AI road cycling coach',
      coachIntroDesc: 'Uses the last 1–2 weeks (adjustable) of rides, strength sessions and recovery data already on intervals.icu to give training, recovery and strength advice.',
      coachDaysOption: 'Analyse last {n} days',
      coachHorizonOption: 'Plan next {n} days',
      coachDaysLabel: 'Data window',
      coachHorizonLabel: 'Plan horizon',
      coachNotesLabel: 'Extra context (optional)',
      coachNotesPlaceholder: 'e.g. weekly training time, days that never work, gym or home equipment, target event, injuries or recent fatigue…',
      coachActionAnalysisTitle: 'Analysis',
      coachActionAnalysisDesc: 'Review load, intensity, recovery and strength work; find the 3–5 highest-value changes',
      coachActionTrainingTitle: 'Training plan',
      coachActionTrainingDesc: 'Day-by-day rides, strength sessions and recovery with executable intensity targets',
      coachActionStrengthTitle: 'Strength plan',
      coachActionStrengthDesc: 'Cycling-specific strength: exercises, sets, reps, intensity, progression and ride scheduling',
      coachActionRecoveryTitle: 'Recovery',
      coachActionRecoveryDesc: 'Read your current recovery state and plan today, the next 48–72 hours and next week',
      coachAskLabel: 'Ask the coach',
      coachAskPlaceholder: 'e.g. I have a race next Wednesday — how should I adjust this week? Or: how do I lose weight without losing power?',
      coachAskButton: 'Ask coach',
      coachNeedQuestion: 'Enter a question for the coach.',
      coachGenerating: 'The AI coach is reading your intervals.icu data and thinking…',
      coachThinking: 'Coach is thinking…',
      coachFailed: 'Could not generate coach advice',
      coachEmpty: 'No quick reports yet',
      coachEmptyDesc: 'Choose a focus above to create a report; use the chat box above for follow-up questions.',
      coachHistoryTitle: 'Previous advice',
      coachModeQuestion: 'Coach Q&A',
      coachWindowDays: 'Last {n} days',
      coachActivityCount: '{n} activities',
      coachPowerOk: 'Power data available',
      coachPowerMissing: 'No power meter data detected',
      coachWellnessOk: 'Some wellness data available',
      coachWellnessMissing: 'No HRV/sleep recovery data',
      coachDisclaimer: 'AI coach advice is for training reference only and is not a substitute for a doctor or qualified coach. Consult a professional first if you have pain, injury or illness.',
      coachModelTitle: 'Coach model',
      coachModelSummaryDsh: 'DSH default model',
      coachModelSummaryApi: 'Custom API model',
      coachModelSummaryKeyMissing: 'API key missing',
      coachModelConfigure: 'Configure',
      coachModelClose: 'Close',
      coachModelSourceLabel: 'Model source',
      coachModelSourceDsh: 'DSH default',
      coachModelSourceApi: 'Custom API',
      coachModelDshHint: 'Use the default model configured in this Harness profile. No API key is needed.',
      coachModelBaseUrlLabel: 'API base URL',
      coachModelBaseUrlHint: 'Xiaomi MiMo official: https://api.xiaomimimo.com/v1; Token Plan: https://token-plan-cn.xiaomimimo.com/v1 (use the URL shown in your subscription page). Other OpenAI-compatible APIs: enter their /v1 base URL.',
      coachModelModelLabel: 'Model name',
      coachModelModelPlaceholder: 'e.g. mimo-v2.6-pro',
      coachModelKeyLabel: 'API key',
      coachModelKeyPlaceholder: 'sk-... or tp-...',
      coachModelKeySavedPlaceholder: 'Saved — leave blank to keep',
      coachModelKeyHint: 'The API key is stored only in the local DSH credential store and is never displayed. Leave blank to keep the saved key.',
      coachModelGetKey: 'Get a MiMo API key',
      coachModelSave: 'Save model settings',
      coachModelSaving: 'Saving…',
      coachModelSaved: 'Model settings saved',
      coachModelCancel: 'Cancel',
      coachModelSaveFailed: 'Could not save model settings',
      coachModelInvalidUrl: 'Enter an API URL starting with http:// or https://.',
      coachModelRequiredModel: 'Enter a model name.',
      coachModelRequiredKey: 'Enter an API key.',
      coachChatHint: 'The coach remembers this conversation. Enter to send, Shift+Enter for a new line.',
      coachChatNew: 'New chat',
      coachChatResetTitle: 'Clear the current conversation',
      coachChatEmptyTitle: 'Start a coaching conversation',
      coachChatEmptyDesc: 'For example: based on my last 14 days of data, what should I do tomorrow?',
      coachQuickActionsLabel: 'Quick actions',
      coachSyncButton: 'Sync to calendar',
      coachSyncButtonTitle: 'Sync the training sessions in this answer to the intervals.icu calendar',
      coachSyncBarText: 'Answer ready. Preview and sync the training sessions in this answer to your intervals.icu calendar.',
      coachPlanTitle: 'Sync to intervals.icu calendar',
      coachPlanIntro: 'The AI extracted these sessions from this answer. You can edit the date, start time, type, duration, name and content before writing. Confirm to write them to your intervals.icu calendar. Syncing the same answer again updates the same sessions.',
      coachPlanLoading: 'Extracting the training schedule…',
      coachPlanEmpty: 'No sessions with concrete dates were found. Ask the coach for a day-by-day plan and try again.',
      coachPlanConfirm: 'Write {n} sessions',
      coachPlanCancel: 'Cancel',
      coachPlanCloseDone: 'Done',
      coachPlanSyncing: 'Writing to the intervals.icu calendar…',
      coachPlanDone: 'Wrote {n} sessions to your intervals.icu calendar.',
      coachPlanDurationMin: '{n} min',
      coachPlanStructuredNote: 'Structured cycling steps included; intervals.icu will build the workout structure. Editing duration or content turns this into a plain-text session.',
      coachPlanDateLabel: 'Date',
      coachPlanTimeLabel: 'Start time',
      coachPlanTypeLabel: 'Type',
      coachPlanDurationLabel: 'Duration (min)',
      coachPlanNameLabel: 'Name',
      coachPlanContentLabel: 'Content',
      coachPlanInvalidDate: 'Set each date between today and 365 days from now.',
      coachPlanInvalidName: 'Enter a name for each session.',
      coachPlanInvalidDuration: 'Duration must be 1–600 minutes, or leave it empty.',
    };

    function apiUrl(path) {
      try {
        // Use the page's own base URL. In the Desktop app the page is served
        // from dsh-app://app/ and its protocol handler forwards every other
        // path to the Host with the desktop credential; fetching the Host URL
        // directly would be a cross-origin request and fail.
        return new URL(API_PREFIX + path, document.baseURI).toString();
      } catch {
        return `/${API_PREFIX}${path}`;
      }
    }

    function localText(zh, en) {
      try {
        return String(document.documentElement.lang || '').toLowerCase().startsWith('en') ? en : zh;
      } catch {
        return zh;
      }
    }

    async function apiRequest(path, options) {
      const method = (options && options.method) || 'GET';
      const body = options && options.body;
      let response;
      try {
        response = await fetch(apiUrl(path), {
          method,
          credentials: 'same-origin',
          cache: 'no-store',
          headers:
            body !== undefined
              ? { 'Content-Type': 'application/json', Accept: 'application/json' }
              : { Accept: 'application/json' },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
      } catch (fetchError) {
        const error = new Error(
          `${localText('无法连接面板服务：', 'Could not reach the panel service: ')}${
            (fetchError && fetchError.message) || String(fetchError)
          }`,
        );
        error.code = 'network';
        throw error;
      }
      const text = await response.text();
      let data = {};
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          const error = new Error(
            localText('服务器返回了无法解析的响应', 'The server returned an unreadable response'),
          );
          error.code = 'badResponse';
          throw error;
        }
      }
      if (!response.ok || data.ok === false) {
        const error = new Error(
          data.error || `${localText('请求失败', 'Request failed')} (HTTP ${response.status})`,
        );
        error.status = response.status;
        throw error;
      }
      return data;
    }

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function fmtClock(ts) {
      if (!ts) return '';
      const d = new Date(ts);
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    }

    function fmtDateTime(ts) {
      if (!ts) return '';
      const d = new Date(ts);
      return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
        d.getMinutes(),
      )}`;
    }

    function durationLabel(startedAt, finishedAt, running) {
      if (!startedAt) return '';
      const end = finishedAt || (running ? Date.now() : startedAt);
      const seconds = Math.max(0, (end - startedAt) / 1000);
      if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)}s`;
      return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
    }

    const ICON_PATHS = {
      activity: [['path', { d: 'M2.5 12h4l2.3-6 4.4 12 2.3-6h6' }]],
      calendar: [
        ['rect', { x: '3', y: '4.5', width: '18', height: '16', rx: '2.5' }],
        ['path', { d: 'M3 9.5h18M8 2.5v3M16 2.5v3' }],
      ],
      sliders: [
        ['path', { d: 'M4 7h10M18 7h2M4 12h2M10 12h10M4 17h8M16 17h4' }],
        ['circle', { cx: '16', cy: '7', r: '2' }],
        ['circle', { cx: '8', cy: '12', r: '2' }],
        ['circle', { cx: '14', cy: '17', r: '2' }],
      ],
      refresh: [
        ['path', { d: 'M20 11a8 8 0 0 0-14.6-4.4L4 8' }],
        ['path', { d: 'M4 4v4h4' }],
        ['path', { d: 'M4 13a8 8 0 0 0 14.6 4.4L20 16' }],
        ['path', { d: 'M20 20v-4h-4' }],
      ],
      check: [['path', { d: 'M4.5 12.5l5 5 10-11' }]],
      alert: [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['path', { d: 'M12 7.5v5.5M12 16.2v.2' }],
      ],
      eye: [
        ['path', { d: 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z' }],
        ['circle', { cx: '12', cy: '12', r: '2.6' }],
      ],
      eyeOff: [
        ['path', { d: 'M3 3l18 18' }],
        ['path', { d: 'M10.6 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16.7 16.7 0 0 1-3 3.7' }],
        ['path', { d: 'M6.2 7.3A16 16 0 0 0 2.5 12s3.5 6 9.5 6c1.2 0 2.4-.2 3.4-.6' }],
        ['path', { d: 'M9.9 9.9a3 3 0 0 0 4.2 4.2' }],
      ],
      logout: [
        ['path', { d: 'M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4' }],
        ['path', { d: 'M15 8l4 4-4 4M19 12H9' }],
      ],
      external: [
        ['path', { d: 'M14 4h6v6' }],
        ['path', { d: 'M20 4l-9 9' }],
        ['path', { d: 'M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4' }],
      ],
      chevron: [['path', { d: 'M6 9l6 6 6-6' }]],
      lock: [
        ['rect', { x: '5', y: '10.5', width: '14', height: '10', rx: '2.2' }],
        ['path', { d: 'M8 10.5V8a4 4 0 0 1 8 0v2.5' }],
      ],
      clock: [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['path', { d: 'M12 7v5l3.2 2' }],
      ],
      bike: [
        ['circle', { cx: '5.5', cy: '17', r: '3.2' }],
        ['circle', { cx: '18.5', cy: '17', r: '3.2' }],
        ['path', { d: 'M8 17l3.5-6.5L15 17M11.5 10.5h4.2L18.5 17M9.5 7.5h3M14 8.5l1.7 2' }],
      ],
      chart: [['path', { d: 'M4 20V10M10 20V4M16 20v-7M22 20V7' }]],
      close: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
      shield: [
        ['path', { d: 'M12 3l7.5 3v5.5c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V6L12 3Z' }],
        ['path', { d: 'M9 12l2 2 4-4.2' }],
      ],
      key: [
        ['circle', { cx: '8', cy: '15', r: '4' }],
        ['path', { d: 'M11 12l8-8M16.5 6.5l2.5 2.5M14.5 8.5l2 2' }],
      ],
      arrowRight: [['path', { d: 'M4 12h15M13 6l6 6-6 6' }]],
      spark: [
        ['path', { d: 'M12 3l1.7 4.6L18.3 9l-4.6 1.4L12 15l-1.7-4.6L5.7 9l4.6-1.4L12 3Z' }],
        ['path', { d: 'M18.8 15.2l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z' }],
      ],
      dumbbell: [
        ['path', { d: 'M6.5 7v10M17.5 7v10M3 10v4M21 10v4M6.5 12h11' }],
      ],
      heart: [
        ['path', { d: 'M12 20s-7-4.35-7-9.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 7 4.5C19 15.65 12 20 12 20Z' }],
      ],
      moon: [
        ['path', { d: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z' }],
      ],
      send: [
        ['path', { d: 'M4 12l16-8-6 16-2.5-6L4 12Z' }],
        ['path', { d: 'M11.5 14l8.5-10' }],
      ],
    };

    function Icon({ name, size = 18 }) {
      const parts = ICON_PATHS[name] || [];
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          style: { display: 'block', flex: 'none' },
        },
        parts.map(([tag, attrs], index) => h(tag, { key: index, ...attrs })),
      );
    }

    function BrandGlyph({ size = 26, mono = false }) {
      const blue = mono ? 'currentColor' : 'var(--dsw-alias-brand-primary)';
      const teal = mono ? 'currentColor' : 'var(--dsw-alias-state-success-primary)';
      return h(
        'svg',
        {
          viewBox: '0 0 36 36',
          width: size,
          height: size,
          fill: 'none',
          'aria-hidden': true,
          style: { display: 'block' },
        },
        h('path', {
          d: 'M9 12.5h16',
          stroke: blue,
          strokeWidth: 3.1,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M21.5 7.5l5.5 5-5.5 5',
          stroke: blue,
          strokeWidth: 3.1,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M27 23.5H11',
          stroke: teal,
          strokeWidth: 3.1,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M14.5 18.5L9 23.5l5.5 5',
          stroke: teal,
          strokeWidth: 3.1,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function Spinner({ size = 14 }) {
      return h('span', {
        className: 'igs-spinner',
        'aria-hidden': true,
        style: { width: size, height: size },
      });
    }

    function Pill({ tone, children, dot = true, live = false }) {
      return h(
        'span',
        {
          className: `igs-pill igs-pill-${tone || 'off'}`,
          role: live ? 'status' : undefined,
          'aria-live': live ? 'polite' : undefined,
        },
        dot ? h('span', { className: 'igs-pill-dot', 'aria-hidden': true }) : null,
        children,
      );
    }

    function SwitchRow({ label, hint, checked, onChange, disabled, id }) {
      return h(
        'label',
        { className: 'igs-switch-row', htmlFor: id },
        h(
          'span',
          { className: 'igs-switch-text' },
          h('span', { className: 'igs-switch-label' }, label),
          hint ? h('span', { className: 'igs-switch-hint' }, hint) : null,
        ),
        h(
          'span',
          { className: 'igs-switch' },
          h('input', {
            id,
            type: 'checkbox',
            role: 'switch',
            className: 'igs-switch-input',
            checked,
            disabled,
            onChange: event => onChange(event.target.checked),
          }),
          h(
            'span',
            { className: 'igs-switch-track', 'aria-hidden': true },
            h('span', { className: 'igs-switch-thumb' }),
          ),
        ),
      );
    }

    function SelectField({ id, label, value, options, onChange, disabled }) {
      return h(
        'div',
        { className: 'igs-field' },
        h('label', { className: 'igs-label', htmlFor: id }, label),
        h(
          'div',
          { className: 'igs-select-wrap' },
          h(
            'select',
            {
              id,
              className: 'igs-select',
              value,
              disabled,
              onChange: event => onChange(event.target.value),
            },
            options.map(option =>
              h('option', { key: option.value, value: option.value }, option.label),
            ),
          ),
          h(
            'span',
            { className: 'igs-select-chevron', 'aria-hidden': true },
            h(Icon, { name: 'chevron', size: 15 }),
          ),
        ),
      );
    }

    function ConnectCard({ t, provider, connected, account, onConnect, onDisconnect, locked = false }) {
      const [username, setUsername] = useState('');
      const [password, setPassword] = useState('');
      const [region, setRegion] = useState('international');
      const [apiKey, setApiKey] = useState('');
      const [showSecret, setShowSecret] = useState(false);
      const [error, setError] = useState('');
      const [busy, setBusy] = useState(false);

      useEffect(() => {
        if (account && provider === 'igpsport' && account.region) setRegion(account.region);
      }, [account, provider]);

      const isIgpsport = provider === 'igpsport';
      const name = isIgpsport ? t('igpsportName') : t('intervalsName');

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        setError('');
        let payload;
        if (isIgpsport) {
          if (!username.trim() || !password) {
            setError(t('fillRequired'));
            return;
          }
          payload = { username: username.trim(), password, region };
        } else {
          if (!apiKey.trim()) {
            setError(t('fillRequired'));
            return;
          }
          payload = { apiKey: apiKey.trim() };
        }
        setBusy(true);
        try {
          await onConnect(provider, payload);
          setPassword('');
          setApiKey('');
        } catch (err) {
          setError((err && err.message) || t('connectFailed'));
        } finally {
          setBusy(false);
        }
      }

      async function disconnect() {
        if (busy || locked) return;
        setBusy(true);
        setError('');
        try {
          await onDisconnect(provider);
          setPassword('');
        } catch (err) {
          setError((err && err.message) || t('connectFailed'));
        } finally {
          setBusy(false);
        }
      }

      if (connected) {
        if (isIgpsport) {
          return h(
            'section',
            { className: 'igs-card igs-account is-connected' },
            h(
              'div',
              { className: 'igs-account-head' },
              h(
                'span',
                { className: 'igs-provider-icon igs-provider-igp', 'aria-hidden': true },
                h(Icon, { name: 'bike', size: 19 }),
              ),
              h(
                'div',
                { className: 'igs-account-main' },
                h(
                  'div',
                  { className: 'igs-account-name' },
                  h('span', null, name),
                  h(Pill, { tone: 'ok' }, t('statusConnected')),
                ),
                h(
                  'div',
                  { className: 'igs-account-meta' },
                  `${account.username} · ${
                    account.region === 'china' ? t('regionChina') : t('regionIntl')
                  }${account.memberId ? ` · ID ${account.memberId}` : ''}`,
                ),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'igs-icon-btn',
                  title: t('disconnect'),
                  'aria-label': `${t('disconnect')} ${name}`,
                  onClick: disconnect,
                  disabled: busy || locked,
                },
                busy ? h(Spinner) : h(Icon, { name: 'logout', size: 17 }),
              ),
            ),
          );
        }
        const athlete = account.athlete || {};
        const meta = athlete.name || athlete.id || t('apiKeySaved');
        return h(
          'section',
          { className: 'igs-card igs-account is-connected' },
          h(
            'div',
            { className: 'igs-account-head' },
            h(
              'span',
              { className: 'igs-provider-icon igs-provider-icu', 'aria-hidden': true },
              h(Icon, { name: 'chart', size: 19 }),
            ),
            h(
              'div',
              { className: 'igs-account-main' },
              h(
                'div',
                { className: 'igs-account-name' },
                h('span', null, name),
                h(Pill, { tone: 'ok' }, t('statusConnected')),
              ),
              h('div', { className: 'igs-account-meta' }, String(meta)),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'igs-icon-btn',
                title: t('disconnect'),
                'aria-label': `${t('disconnect')} ${name}`,
                onClick: disconnect,
                disabled: busy || locked,
              },
              busy ? h(Spinner) : h(Icon, { name: 'logout', size: 17 }),
            ),
          ),
        );
      }

      return h(
        'section',
        { className: 'igs-card igs-account' },
        h(
          'div',
          { className: 'igs-account-head' },
          h(
            'span',
            {
              className: `igs-provider-icon ${isIgpsport ? 'igs-provider-igp' : 'igs-provider-icu'}`,
              'aria-hidden': true,
            },
            h(Icon, { name: isIgpsport ? 'bike' : 'chart', size: 19 }),
          ),
          h(
            'div',
            { className: 'igs-account-main' },
            h(
              'div',
              { className: 'igs-account-name' },
              h('span', null, name),
              h(Pill, { tone: 'off', dot: true }, t('statusDisconnected')),
            ),
          ),
        ),
        h('p', { className: 'igs-account-desc' }, isIgpsport ? t('igpsportDesc') : t('intervalsDesc')),
        h(
          'form',
          { className: 'igs-account-form', onSubmit: submit },
          isIgpsport
            ? h(
                React.Fragment,
                null,
                h(
                  'div',
                  { className: 'igs-field' },
                  h(
                    'label',
                    { className: 'igs-label', htmlFor: 'igs-igp-username' },
                    t('accountLabel'),
                  ),
                  h('input', {
                    id: 'igs-igp-username',
                    className: 'igs-input',
                    type: 'text',
                    autoComplete: 'username',
                    value: username,
                    placeholder: t('accountPlaceholder'),
                    onChange: event => setUsername(event.target.value),
                    required: true,
                    disabled: busy,
                    'aria-invalid': error ? true : undefined,
                    'aria-describedby': error ? `igs-connect-error-${provider}` : undefined,
                  }),
                ),
                h(
                  'div',
                  { className: 'igs-field' },
                  h(
                    'label',
                    { className: 'igs-label', htmlFor: 'igs-igp-password' },
                    t('passwordLabel'),
                  ),
                  h(
                    'div',
                    { className: 'igs-input-row' },
                    h('input', {
                      id: 'igs-igp-password',
                      className: 'igs-input igs-input-affix',
                      type: showSecret ? 'text' : 'password',
                      autoComplete: 'current-password',
                      value: password,
                      placeholder: t('passwordPlaceholder'),
                      onChange: event => setPassword(event.target.value),
                      required: true,
                      disabled: busy,
                      'aria-invalid': error ? true : undefined,
                      'aria-describedby': error ? `igs-connect-error-${provider}` : undefined,
                    }),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'igs-input-icon-btn',
                        title: t(showSecret ? 'hideSecret' : 'showSecret'),
                        'aria-label': t(showSecret ? 'hideSecret' : 'showSecret'),
                        onClick: () => setShowSecret(value => !value),
                      },
                      h(Icon, { name: showSecret ? 'eyeOff' : 'eye', size: 16 }),
                    ),
                  ),
                ),
                h(
                  'div',
                  { className: 'igs-field' },
                  h('span', { className: 'igs-label' }, t('regionLabel')),
                  h(
                    'div',
                    { className: 'igs-seg', role: 'group', 'aria-label': t('regionLabel') },
                    [
                      ['international', t('regionIntl')],
                      ['china', t('regionChina')],
                    ].map(([value, label]) =>
                      h(
                        'button',
                        {
                          key: value,
                          type: 'button',
                          className: 'igs-seg-btn',
                          'aria-pressed': region === value,
                          onClick: () => setRegion(value),
                          disabled: busy,
                        },
                        label,
                      ),
                    ),
                  ),
                ),
              )
            : h(
                React.Fragment,
                null,
                h(
                  'div',
                  { className: 'igs-field' },
                  h(
                    'div',
                    { className: 'igs-label-row' },
                    h(
                      'label',
                      { className: 'igs-label', htmlFor: 'igs-icu-key' },
                      t('apiKeyLabel'),
                    ),
                    h(
                      'a',
                      {
                        className: 'igs-link',
                        href: 'https://intervals.icu/settings',
                        target: '_blank',
                        rel: 'noreferrer noopener',
                      },
                      t('getApiKey'),
                      h(Icon, { name: 'external', size: 12 }),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'igs-input-row' },
                    h('input', {
                      id: 'igs-icu-key',
                      className: 'igs-input igs-input-affix',
                      type: showSecret ? 'text' : 'password',
                      autoComplete: 'off',
                      spellCheck: false,
                      value: apiKey,
                      placeholder: t('apiKeyPlaceholder'),
                      onChange: event => setApiKey(event.target.value),
                      required: true,
                      disabled: busy,
                      'aria-invalid': error ? true : undefined,
                      'aria-describedby': error ? `igs-connect-error-${provider}` : undefined,
                    }),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'igs-input-icon-btn',
                        title: t(showSecret ? 'hideSecret' : 'showSecret'),
                        'aria-label': t(showSecret ? 'hideSecret' : 'showSecret'),
                        onClick: () => setShowSecret(value => !value),
                      },
                      h(Icon, { name: showSecret ? 'eyeOff' : 'eye', size: 16 }),
                    ),
                  ),
                ),
                h('p', { className: 'igs-field-hint' }, t('apiKeyHint')),
              ),
          error
            ? h(
                'div',
                {
                  id: `igs-connect-error-${provider}`,
                  className: 'igs-error',
                  role: 'alert',
                },
                h(Icon, { name: 'alert', size: 15 }),
                h('span', null, error),
              )
            : null,
          h(
            'button',
            {
              type: 'submit',
              className: 'igs-btn igs-btn-primary igs-btn-block',
              disabled: busy,
            },
            busy ? h(Spinner) : null,
            busy ? t('connecting') : t('connect'),
          ),
          h('p', { className: 'igs-account-hint' }, t('connectHint')),
        ),
      );
    }

    function ActionCard({
      t,
      tone,
      icon,
      title,
      desc,
      children,
      footNote,
      buttonLabel,
      onRun,
      disabled,
      running,
      lockedHint,
    }) {
      return h(
        'section',
        { className: `igs-action igs-tone-${tone}` },
        h(
          'div',
          { className: 'igs-action-top' },
          h('span', { className: 'igs-action-icon', 'aria-hidden': true }, h(Icon, { name: icon, size: 20 })),
          h(
            'div',
            { className: 'igs-action-heading' },
            h('h3', { className: 'igs-action-title' }, title),
            h('p', { className: 'igs-action-desc' }, desc),
          ),
        ),
        h('div', { className: 'igs-action-body' }, children),
        h(
          'div',
          { className: 'igs-action-foot' },
          lockedHint
            ? h(
                'div',
                { className: 'igs-lock-hint' },
                h(Icon, { name: 'lock', size: 13 }),
                h('span', null, lockedHint),
              )
            : null,
          footNote ? h('p', { className: 'igs-action-note' }, footNote) : null,
          h(
            'button',
            {
              type: 'button',
              className: 'igs-btn igs-btn-primary igs-btn-block',
              onClick: onRun,
              disabled: disabled || running,
            },
            running ? h(Spinner) : h(Icon, { name: icon, size: 16 }),
            running ? `${t('running')}…` : buttonLabel,
          ),
        ),
      );
    }

    function Stats({ t, items }) {
      return h(
        'div',
        { className: 'igs-stats' },
        items.map(item =>
          h(
            'span',
            {
              key: item.label,
              className: `igs-stat${item.tone ? ` igs-stat-${item.tone}` : ''}`,
            },
            h('span', { className: 'igs-stat-num' }, String(item.value ?? 0)),
            h('span', null, item.label),
          ),
        ),
      );
    }

    function SyncResult({ t, result }) {
      if (!result) return null;
      if (result.error) {
        return h(
          'div',
          { className: 'igs-error', role: 'alert' },
          h(Icon, { name: 'alert', size: 15 }),
          h('span', null, result.error),
        );
      }
      return h(Stats, {
        t,
        items: [
          { label: t('statUploaded'), value: result.uploaded },
          { label: t('statLinked'), value: result.linked },
          { label: t('statSkipped'), value: result.skipped },
          { label: t('statFailed'), value: result.failed, tone: result.failed ? 'err' : undefined },
          { label: t('statDownloaded'), value: result.downloaded },
        ],
      });
    }

    function WorkoutResult({ t, result }) {
      if (!result) return null;
      if (result.error) {
        return h(
          'div',
          { className: 'igs-error', role: 'alert' },
          h(Icon, { name: 'alert', size: 15 }),
          h('span', null, result.error),
        );
      }
      const stats = h(Stats, {
        t,
        items: [
          { label: t('statUploaded'), value: result.uploaded },
          { label: t('statSkipped'), value: result.skipped },
          { label: t('statNoSteps'), value: result.noSteps },
          { label: t('statFailed'), value: result.failed, tone: result.failed ? 'err' : undefined },
        ],
      });
      if (!result.folderName) return stats;
      return h(
        React.Fragment,
        null,
        h('p', { className: 'igs-action-note' }, `${t('workoutFolder')}: ${result.folderName}`),
        stats,
      );
    }

    function CourseSyncResult({ result }) {
      if (!result) return null;
      if (result.error) {
        return h(
          'div',
          { className: 'igs-error', role: 'alert' },
          h(Icon, { name: 'alert', size: 15 }),
          h('span', null, result.error),
        );
      }
      return h(Stats, {
        items: [
          { label: '新上传', value: result.uploaded },
          { label: '已更新', value: result.updated },
          { label: '已跳过', value: result.skipped },
          { label: '失败', value: result.failed, tone: result.failed ? 'err' : undefined },
        ],
      });
    }

    function CompareItem({ t, label, before, after }) {
      return h(
        'div',
        { className: 'igs-compare-item' },
        h('div', { className: 'igs-compare-label' }, label),
        h(
          'div',
          { className: 'igs-compare-value' },
          h('span', { className: 'igs-compare-before' }, String(before ?? '—')),
          h(Icon, { name: 'arrowRight', size: 12 }),
          h('span', { className: 'igs-compare-after' }, String(after ?? '—')),
        ),
      );
    }

    function ZonesResult({ t, result }) {
      if (!result) return null;
      if (result.error) {
        return h(
          'div',
          { className: 'igs-error', role: 'alert' },
          h(Icon, { name: 'alert', size: 15 }),
          h('span', null, result.error),
        );
      }
      const before = result.before || {};
      const after = result.after || {};
      const fmt = (key, fallbackKey) => ({
        b: before[key],
        a: after[key] !== undefined && after[key] !== null ? after[key] : result[fallbackKey],
      });
      const ftp = fmt('ftp', 'ftp');
      const lthr = fmt('lthr', 'lthr');
      const mhr = fmt('mhr', 'mhr');
      const weight = fmt('weight', 'weight');
      const powerZones = after.power_zones || before.power_zones;
      const hrZones = after.hr_zones || before.hr_zones;
      return h(
        'div',
        { className: 'igs-zones-result' },
        h(
          'div',
          { className: 'igs-compare' },
          h(CompareItem, { t, label: t('thresholdFtp'), before: ftp.b, after: ftp.a }),
          h(CompareItem, { t, label: t('thresholdLthr'), before: lthr.b, after: lthr.a }),
          h(CompareItem, { t, label: t('thresholdMhr'), before: mhr.b, after: mhr.a }),
          h(CompareItem, { t, label: t('thresholdWeight'), before: weight.b, after: weight.a }),
        ),
        powerZones
          ? h(
              'div',
              { className: 'igs-zone-line' },
              h('span', { className: 'igs-zone-label' }, t('powerZones')),
              h('span', { className: 'igs-zones-text' }, powerZones),
            )
          : null,
        hrZones
          ? h(
              'div',
              { className: 'igs-zone-line' },
              h('span', { className: 'igs-zone-label' }, t('hrZones')),
              h('span', { className: 'igs-zones-text' }, hrZones),
            )
          : null,
      );
    }

    function JobResult({ t, job }) {
      const result = job.result;
      if (!result) return null;
      const blocks = [];
      if (job.type === 'sync') {
        if (!result.sync || result.sync.error) return null;
        blocks.push(h(SyncResult, { key: 'sync', t, result: result.sync }));
      } else if (job.type === 'workouts') {
        if (!result.workouts || result.workouts.error) return null;
        blocks.push(h(WorkoutResult, { key: 'workouts', t, result: result.workouts }));
      } else if (job.type === 'zones') {
        if (!result.zones || result.zones.error) return null;
        blocks.push(h(ZonesResult, { key: 'zones', t, result: result.zones }));
      } else if (job.type === 'courses') {
        if (!result.courses) return null;
        blocks.push(h(CourseSyncResult, { key: 'courses', result: result.courses }));
      } else {
        if (result.sync) {
          blocks.push(
            h(
              'div',
              { key: 'sync', className: 'igs-result-block' },
              h('div', { className: 'igs-result-heading' }, t('cardActivitiesTitle')),
              h(SyncResult, { t, result: result.sync }),
            ),
          );
        }
        if (result.workouts) {
          blocks.push(
            h(
              'div',
              { key: 'workouts', className: 'igs-result-block' },
              h('div', { className: 'igs-result-heading' }, t('cardWorkoutsTitle')),
              h(WorkoutResult, { t, result: result.workouts }),
            ),
          );
        }
        if (result.zones) {
          blocks.push(
            h(
              'div',
              { key: 'zones', className: 'igs-result-block' },
              h('div', { className: 'igs-result-heading' }, t('cardZonesTitle')),
              h(ZonesResult, { t, result: result.zones }),
            ),
          );
        }
      }
      if (!blocks.length) return null;
      return h('div', { className: 'igs-result' }, blocks);
    }

    function logLineClass(text) {
      const value = String(text || '');
      if (/^[✗⚠]/.test(value)) return 'err';
      if (/^[✓↔↻]/.test(value)) return 'ok';
      if (/^↷/.test(value)) return 'muted';
      return '';
    }

    function JobPanel({ t, job }) {
      const [now, setNow] = useState(Date.now());
      const logRef = useRef(null);
      const running = job.status === 'running';

      useEffect(() => {
        if (!running) return undefined;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
      }, [running]);

      useEffect(() => {
        const el = logRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      }, [job.id, job.logs ? job.logs.length : 0]);

      const title = t(`job_${job.type}`);
      const statusLabel = running
        ? t('running')
        : job.status === 'succeeded'
          ? t('succeeded')
          : job.error
            ? t('jobFailed')
            : t('failed');
      const tone = running ? 'run' : job.status === 'succeeded' ? 'ok' : 'err';
      const logs = job.logs || [];
      const duration = durationLabel(job.startedAt, job.finishedAt, running);

      return h(
        'section',
        { className: 'igs-job', 'aria-label': title },
        h(
          'div',
          { className: 'igs-job-head' },
          h(
            'span',
            { className: `igs-job-state igs-job-state-${tone}`, 'aria-hidden': true },
            running
              ? h(Spinner, { size: 16 })
              : h(Icon, { name: job.status === 'succeeded' ? 'check' : 'alert', size: 17 }),
          ),
          h('span', { className: 'igs-job-title' }, title),
          h(Pill, { tone, dot: false, live: true }, statusLabel),
          h('span', { className: 'igs-job-time' }, `${fmtDateTime(job.startedAt)} · ${duration}`),
        ),
        h(
          'div',
          {
            className: `igs-progress ${running ? 'is-running' : job.status === 'succeeded' ? 'is-done' : 'is-failed'}`,
            role: 'progressbar',
            'aria-label': title,
            'aria-valuetext': statusLabel,
          },
          h('span', { className: 'igs-progress-bar' }),
        ),
        job.error
          ? h(
              'div',
              { className: 'igs-error', role: 'alert' },
              h(Icon, { name: 'alert', size: 15 }),
              h('span', null, job.error),
            )
          : null,
        h(JobResult, { t, job }),
        logs.length
          ? h(
              React.Fragment,
              null,
              h('div', { className: 'igs-log-head' }, t('logTitle')),
              h(
                'div',
                { className: 'igs-log', role: 'log', 'aria-live': 'off', ref: logRef },
                logs.map((line, index) =>
                  h(
                    'div',
                    {
                      key: `${line.t}-${index}`,
                      className: `igs-log-line ${logLineClass(line.text)}`,
                    },
                    h('span', { className: 'igs-log-time' }, fmtClock(line.t)),
                    h('span', null, line.text),
                  ),
                ),
              ),
            )
          : null,
      );
    }

    function HistoryPanel({ t, history, currentJobId }) {
      const rows = (history || []).filter(item => item.id !== currentJobId).slice(-6).reverse();
      if (!rows.length) return null;
      return h(
        'section',
        { className: 'igs-card igs-history' },
        h('h2', { className: 'igs-section-title' }, t('historyTitle')),
        h(
          'div',
          { className: 'igs-history-list' },
          rows.map(item =>
            h(
              'div',
              { key: item.id, className: 'igs-history-row' },
              h(
                'span',
                {
                  className: `igs-history-icon ${
                    item.status === 'succeeded' ? 'ok' : 'err'
                  }`,
                  'aria-hidden': true,
                },
                h(Icon, { name: item.status === 'succeeded' ? 'check' : 'alert', size: 15 }),
              ),
              h(
                'span',
                { className: 'igs-sr-only' },
                item.status === 'succeeded' ? t('succeeded') : t('failed'),
              ),
              h(
                'div',
                { className: 'igs-history-main' },
                h('span', { className: 'igs-history-label' }, t(`job_${item.type}`)),
                h('span', { className: 'igs-history-summary', title: item.summary || '' }, item.summary || ''),
              ),
              h('span', { className: 'igs-history-time' }, fmtDateTime(item.finishedAt || item.startedAt)),
            ),
          ),
        ),
      );
    }

    function tf(t, key, values) {
      let text = t(key);
      for (const [name, value] of Object.entries(values || {})) {
        text = text.split(`{${name}}`).join(String(value));
      }
      return text;
    }

    function coachModeLabel(t, mode) {
      if (mode === 'training') return t('coachActionTrainingTitle');
      if (mode === 'strength') return t('coachActionStrengthTitle');
      if (mode === 'recovery') return t('coachActionRecoveryTitle');
      if (mode === 'question') return t('coachModeQuestion');
      return t('coachActionAnalysisTitle');
    }

    function coachModeIcon(mode) {
      if (mode === 'training') return 'calendar';
      if (mode === 'strength') return 'dumbbell';
      if (mode === 'recovery') return 'moon';
      if (mode === 'question') return 'send';
      return 'activity';
    }

    function renderInlineMarkdown(text, prefix) {
      const parts = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
      return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return h('strong', { key: `${prefix}-b${index}` }, part.slice(2, -2));
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return h('code', { key: `${prefix}-c${index}`, className: 'igs-inline-code' }, part.slice(1, -1));
        }
        return part;
      });
    }

    function splitTableRow(line) {
      return line
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map(cell => cell.trim());
    }

    function isTableSeparator(line) {
      if (!line || !line.includes('|')) return false;
      const cells = splitTableRow(line);
      return cells.length > 0 && cells.every(cell => /^:?-{2,}:?$/.test(cell));
    }

    function isMarkdownBlockStart(line) {
      const trimmed = line.trim();
      return (
        !trimmed ||
        /^```/.test(trimmed) ||
        /^#{1,4}\s+/.test(trimmed) ||
        /^([-*•])\s+/.test(trimmed) ||
        /^\d+[.)]\s+/.test(trimmed) ||
        /^>\s?/.test(trimmed) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(trimmed) ||
        trimmed.startsWith('|')
      );
    }

    function Markdown({ text }) {
      const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
      const blocks = [];
      let index = 0;
      let key = 0;
      while (index < lines.length) {
        const raw = lines[index];
        const trimmed = raw.trim();
        if (!trimmed) {
          index += 1;
          continue;
        }
        if (/^```/.test(trimmed)) {
          index += 1;
          const code = [];
          while (index < lines.length && !/^```/.test(lines[index].trim())) {
            code.push(lines[index]);
            index += 1;
          }
          if (index < lines.length) index += 1;
          blocks.push(
            h('pre', { key: key++ }, h('code', null, code.join('\n'))),
          );
          continue;
        }
        const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
        if (heading) {
          const level = heading[1].length;
          const tag = level <= 2 ? 'h3' : level === 3 ? 'h4' : 'h5';
          blocks.push(
            h(tag, { key: key++ }, renderInlineMarkdown(heading[2], `h${key}`)),
          );
          index += 1;
          continue;
        }
        if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
          blocks.push(h('hr', { key: key++ }));
          index += 1;
          continue;
        }
        if (trimmed.startsWith('|') && index + 1 < lines.length && isTableSeparator(lines[index + 1])) {
          const headers = splitTableRow(lines[index]);
          index += 2;
          const rows = [];
          while (index < lines.length && lines[index].trim().startsWith('|')) {
            rows.push(splitTableRow(lines[index]));
            index += 1;
          }
          blocks.push(
            h(
              'div',
              { key: key++, className: 'igs-md-table-wrap' },
              h(
                'table',
                null,
                h(
                  'thead',
                  null,
                  h(
                    'tr',
                    null,
                    headers.map((header, cellIndex) =>
                      h('th', { key: cellIndex }, renderInlineMarkdown(header, `th${cellIndex}`)),
                    ),
                  ),
                ),
                h(
                  'tbody',
                  null,
                  rows.map((row, rowIndex) =>
                    h(
                      'tr',
                      { key: rowIndex },
                      headers.map((_, cellIndex) =>
                        h(
                          'td',
                          { key: cellIndex },
                          renderInlineMarkdown(row[cellIndex] || '', `td${rowIndex}-${cellIndex}`),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          );
          continue;
        }
        if (/^([-*•])\s+/.test(trimmed)) {
          const items = [];
          while (index < lines.length && /^\s*([-*•])\s+/.test(lines[index])) {
            items.push(lines[index].replace(/^\s*[-*•]\s+/, ''));
            index += 1;
          }
          blocks.push(
            h(
              'ul',
              { key: key++ },
              items.map((item, itemIndex) =>
                h('li', { key: itemIndex }, renderInlineMarkdown(item, `li${itemIndex}`)),
              ),
            ),
          );
          continue;
        }
        if (/^\s*\d+[.)]\s+/.test(raw)) {
          const items = [];
          while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
            items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ''));
            index += 1;
          }
          blocks.push(
            h(
              'ol',
              { key: key++ },
              items.map((item, itemIndex) =>
                h('li', { key: itemIndex }, renderInlineMarkdown(item, `oli${itemIndex}`)),
              ),
            ),
          );
          continue;
        }
        if (/^>\s?/.test(trimmed)) {
          const quote = [];
          while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
            quote.push(lines[index].replace(/^\s*>\s?/, ''));
            index += 1;
          }
          blocks.push(
            h(
              'blockquote',
              { key: key++ },
              quote.map((line, lineIndex) =>
                h('p', { key: lineIndex }, renderInlineMarkdown(line, `q${lineIndex}`)),
              ),
            ),
          );
          continue;
        }
        const paragraph = [raw];
        index += 1;
        while (index < lines.length && !isMarkdownBlockStart(lines[index])) {
          paragraph.push(lines[index]);
          index += 1;
        }
        blocks.push(
          h('p', { key: key++ }, renderInlineMarkdown(paragraph.join('\n'), `p${key}`)),
        );
      }
      return h('div', { className: 'igs-md' }, blocks);
    }

    function CoachChat({
      t,
      messages,
      sending,
      disabled,
      onSend,
      onReset,
      quickActions = [],
      onQuickAction,
      onSyncMessage,
    }) {
      const [input, setInput] = useState('');
      const listRef = useRef(null);
      const busy = sending || disabled;
      const lastAssistant = [...messages].reverse().find(message => message && message.role === 'assistant');

      useEffect(() => {
        const el = listRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      }, [messages.length, sending]);

      async function submit(event) {
        if (event) event.preventDefault();
        if (busy) return;
        const text = input.trim();
        if (!text) return;
        setInput('');
        const ok = await onSend(text);
        if (ok === false) setInput(text);
      }

      function handleKeyDown(event) {
        if (
          event.key === 'Enter' &&
          !event.shiftKey &&
          !(event.nativeEvent && event.nativeEvent.isComposing)
        ) {
          event.preventDefault();
          void submit();
        }
      }

      return h(
        'section',
        { className: 'igs-chat', 'aria-label': t('coachAskLabel') },
        h(
          'div',
          { className: 'igs-chat-head' },
          h(
            'span',
            { className: 'igs-chat-head-icon', 'aria-hidden': true },
            h(Icon, { name: 'spark', size: 18 }),
          ),
          h(
            'div',
            { className: 'igs-chat-head-text' },
            h('h2', { className: 'igs-chat-title' }, t('coachAskLabel')),
            h('p', { className: 'igs-chat-hint' }, t('coachChatHint')),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'igs-btn igs-btn-ghost igs-chat-new',
              title: t('coachChatResetTitle'),
              onClick: onReset,
              disabled: busy || !messages.length,
            },
            h(Icon, { name: 'refresh', size: 14 }),
            t('coachChatNew'),
          ),
        ),
        quickActions.length
          ? h(
              'div',
              {
                className: 'igs-chat-quick',
                role: 'group',
                'aria-label': t('coachQuickActionsLabel'),
              },
              h('span', { className: 'igs-chat-quick-label' }, t('coachQuickActionsLabel')),
              quickActions.map(action =>
                h(
                  'button',
                  {
                    key: action.mode,
                    type: 'button',
                    className: 'igs-quick-chip',
                    title: action.desc,
                    onClick: () => {
                      if (onQuickAction) onQuickAction(action.mode);
                    },
                    disabled: busy,
                  },
                  h(Icon, { name: action.icon || 'spark', size: 14 }),
                  action.title,
                ),
              ),
            )
          : null,
        h(
          'div',
          {
            className: 'igs-chat-messages',
            ref: listRef,
            role: 'log',
            'aria-live': 'polite',
          },
          messages.length === 0 && !sending
            ? h(
                'div',
                { className: 'igs-chat-empty' },
                h(Icon, { name: 'spark', size: 20 }),
                h('div', { className: 'igs-chat-empty-title' }, t('coachChatEmptyTitle')),
                h('div', { className: 'igs-chat-empty-desc' }, t('coachChatEmptyDesc')),
              )
            : null,
          messages.map(message =>
            message.role === 'user'
              ? h(
                  'div',
                  { key: message.id, className: 'igs-chat-row user' },
                  h('div', { className: 'igs-chat-bubble user' }, String(message.text)),
                )
              : h(
                  'div',
                  { key: message.id, className: 'igs-chat-row assistant' },
                  h(
                    'span',
                    { className: 'igs-chat-avatar', 'aria-hidden': true },
                    h(Icon, { name: 'spark', size: 15 }),
                  ),
                  h(
                    'div',
                    { className: 'igs-chat-bubble assistant' },
                    h(Markdown, { text: String(message.text) }),
                    onSyncMessage
                      ? h(
                          'div',
                          { className: 'igs-chat-msg-actions' },
                          h(
                            'button',
                            {
                              type: 'button',
                              className: 'igs-chat-sync-btn',
                              title: t('coachSyncButtonTitle'),
                              onClick: () => onSyncMessage(message),
                              disabled: busy,
                            },
                            h(Icon, { name: 'calendar', size: 13 }),
                            t('coachSyncButton'),
                          ),
                        )
                      : null,
                  ),
                ),
          ),
          sending
            ? h(
                'div',
                { className: 'igs-chat-row assistant', role: 'status' },
                h(
                  'span',
                  { className: 'igs-chat-avatar', 'aria-hidden': true },
                  h(Icon, { name: 'spark', size: 15 }),
                ),
                h(
                  'div',
                  { className: 'igs-chat-bubble assistant igs-chat-pending' },
                  h(Spinner, { size: 14 }),
                  h('span', null, t('coachThinking')),
                ),
              )
            : null,
        ),
        lastAssistant && onSyncMessage && !busy
          ? h(
              'div',
              { className: 'igs-chat-syncbar' },
              h('span', { className: 'igs-chat-syncbar-text' }, t('coachSyncBarText')),
              h(
                'button',
                {
                  type: 'button',
                  className: 'igs-btn igs-btn-ghost igs-chat-sync-main',
                  title: t('coachSyncButtonTitle'),
                  onClick: () => onSyncMessage(lastAssistant),
                },
                h(Icon, { name: 'calendar', size: 15 }),
                t('coachSyncButton'),
              ),
            )
          : null,
        h(
          'form',
          { className: 'igs-chat-input-row', onSubmit: submit },
          h('textarea', {
            className: 'igs-textarea igs-chat-input',
            rows: 2,
            value: input,
            placeholder: t('coachAskPlaceholder'),
            onChange: event => setInput(event.target.value),
            onKeyDown: handleKeyDown,
            disabled: busy,
            'aria-label': t('coachAskLabel'),
          }),
          h(
            'button',
            {
              type: 'submit',
              className: 'igs-btn igs-btn-primary igs-chat-send',
              disabled: busy || !input.trim(),
            },
            sending ? h(Spinner) : h(Icon, { name: 'send', size: 16 }),
            sending ? t('coachThinking') : t('coachAskButton'),
          ),
        ),
      );
    }

    function PlanSyncDialog({ t, plan, onClose, onConfirm }) {
      const [draft, setDraft] = useState(() =>
        (plan && Array.isArray(plan.events) ? plan.events : []).map(event => ({
          ...event,
          steps: Array.isArray(event.steps) ? event.steps.map(step => ({ ...step })) : [],
          start_time: event.start_time || '',
          duration_min:
            event.duration_min === null || event.duration_min === undefined ? '' : event.duration_min,
          description: event.description || '',
          name: event.name || '',
        })),
      );
      const [draftError, setDraftError] = useState('');

      useEffect(() => {
        if (!plan) return undefined;
        function handleKey(event) {
          if (event.key === 'Escape' && !plan.loading && !plan.syncing) onClose();
        }
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
      }, [plan, onClose]);

      useEffect(() => {
        if (!plan || plan.loading || plan.done) return;
        setDraft(
          (Array.isArray(plan.events) ? plan.events : []).map(event => ({
            ...event,
            steps: Array.isArray(event.steps) ? event.steps.map(step => ({ ...step })) : [],
            start_time: event.start_time || '',
            duration_min:
              event.duration_min === null || event.duration_min === undefined ? '' : event.duration_min,
            description: event.description || '',
            name: event.name || '',
          })),
        );
        setDraftError('');
      }, [plan && plan.messageId, plan && plan.loading, plan && plan.done]);

      if (!plan) return null;
      const busy = Boolean(plan.loading || plan.syncing);
      const cyclingTypes = ['Ride', 'VirtualRide', 'GravelRide', 'MountainBikeRide'];
      const typeOptions = [
        'Ride',
        'VirtualRide',
        'GravelRide',
        'MountainBikeRide',
        'WeightTraining',
        'Run',
        'Swim',
        'Walk',
        'Hike',
        'Rowing',
        'Skiing',
        'Other',
      ];
      const today = new Date();
      const minDate = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;
      const maxDateValue = new Date(today);
      maxDateValue.setDate(maxDateValue.getDate() + 365);
      const maxDate = `${maxDateValue.getFullYear()}-${pad2(maxDateValue.getMonth() + 1)}-${pad2(
        maxDateValue.getDate(),
      )}`;

      function updateEvent(index, patch) {
        setDraftError('');
        setDraft(prev =>
          prev.map((event, eventIndex) => {
            if (eventIndex !== index) return event;
            const next = { ...event, ...patch };
            // Editing the duration or description of a structured ride turns
            // it into a plain-text session so the written content matches what
            // the rider sees in the editor.
            if ('duration_min' in patch || 'description' in patch) {
              next.steps = [];
              delete next.workout_text;
            } else if ('type' in patch && !cyclingTypes.includes(patch.type)) {
              next.steps = [];
              delete next.workout_text;
            }
            return next;
          }),
        );
      }

      function confirm() {
        let message = '';
        for (const event of draft) {
          const date = String(event.date || '').trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < minDate || date > maxDate) {
            message = t('coachPlanInvalidDate');
            break;
          }
          if (!String(event.name || '').trim()) {
            message = t('coachPlanInvalidName');
            break;
          }
          if (
            event.duration_min !== '' &&
            event.duration_min !== null &&
            event.duration_min !== undefined
          ) {
            const minutes = Number(event.duration_min);
            if (!Number.isFinite(minutes) || minutes < 1 || minutes > 600) {
              message = t('coachPlanInvalidDuration');
              break;
            }
          }
        }
        if (message) {
          setDraftError(message);
          return;
        }
        onConfirm(
          draft.map(event => ({
            ...event,
            name: String(event.name || '').trim(),
            description: String(event.description || '').trim(),
            start_time: event.start_time || null,
            duration_min:
              event.duration_min === '' ||
              event.duration_min === null ||
              event.duration_min === undefined
                ? null
                : Math.round(Number(event.duration_min)),
          })),
        );
      }

      return h(
        'div',
        {
          className: 'igs-modal-backdrop',
          onMouseDown: event => {
            if (event.target === event.currentTarget && !busy) onClose();
          },
        },
        h(
          'div',
          {
            className: 'igs-modal',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'igs-plan-title',
            onMouseDown: event => event.stopPropagation(),
          },
          h(
            'div',
            { className: 'igs-modal-head' },
            h(Icon, { name: 'calendar', size: 18 }),
            h('h2', { id: 'igs-plan-title', className: 'igs-modal-title' }, t('coachPlanTitle')),
            h(
              'button',
              {
                type: 'button',
                className: 'igs-icon-btn igs-modal-close',
                'aria-label': t('dismiss'),
                title: t('dismiss'),
                onClick: onClose,
                disabled: busy,
              },
              h(Icon, { name: 'close', size: 15 }),
            ),
          ),
          h(
            'div',
            { className: 'igs-modal-body' },
            plan.loading
              ? h(
                  'div',
                  { className: 'igs-plan-loading', role: 'status', 'aria-live': 'polite' },
                  h(Spinner, { size: 18 }),
                  h('span', null, t('coachPlanLoading')),
                )
              : null,
            !plan.loading && (plan.error || draftError)
              ? h(
                  'div',
                  { className: 'igs-error igs-banner', role: 'alert' },
                  h(Icon, { name: 'alert', size: 16 }),
                  h('span', { className: 'igs-banner-text' }, draftError || plan.error),
                )
              : null,
            !plan.loading && !plan.error && !draftError && plan.done
              ? h(
                  'div',
                  { className: 'igs-success', role: 'status' },
                  h(Icon, { name: 'check', size: 15 }),
                  h('span', null, tf(t, 'coachPlanDone', { n: plan.syncedCount || 0 })),
                )
              : null,
            !plan.loading && !plan.error && !plan.done && !draft.length
              ? h(
                  'div',
                  { className: 'igs-plan-empty' },
                  h(Icon, { name: 'spark', size: 20 }),
                  h('p', null, t('coachPlanEmpty')),
                )
              : null,
            !plan.loading && !plan.done && draft.length
              ? [
                  h('p', { className: 'igs-plan-intro', key: 'intro' }, t('coachPlanIntro')),
                  h(
                    'div',
                    { className: 'igs-plan-list', key: 'list' },
                    draft.map((event, index) =>
                      h(
                        'div',
                        { key: `${plan.messageId}-${index}`, className: 'igs-plan-item' },
                        h(
                          'div',
                          { className: 'igs-plan-fields' },
                          h(
                            'label',
                            { className: 'igs-plan-field' },
                            h('span', { className: 'igs-plan-field-label' }, t('coachPlanDateLabel')),
                            h('input', {
                              type: 'date',
                              className: 'igs-input igs-plan-input',
                              value: event.date || '',
                              min: minDate,
                              max: maxDate,
                              onChange: change => updateEvent(index, { date: change.target.value }),
                              disabled: busy,
                              'aria-label': t('coachPlanDateLabel'),
                            }),
                          ),
                          h(
                            'label',
                            { className: 'igs-plan-field' },
                            h('span', { className: 'igs-plan-field-label' }, t('coachPlanTimeLabel')),
                            h('input', {
                              type: 'time',
                              className: 'igs-input igs-plan-input',
                              value: event.start_time || '',
                              onChange: change =>
                                updateEvent(index, { start_time: change.target.value }),
                              disabled: busy,
                              'aria-label': t('coachPlanTimeLabel'),
                            }),
                          ),
                          h(
                            'label',
                            { className: 'igs-plan-field' },
                            h('span', { className: 'igs-plan-field-label' }, t('coachPlanTypeLabel')),
                            h(
                              'select',
                              {
                                className: 'igs-select igs-plan-input',
                                value: event.type || 'Other',
                                onChange: change => updateEvent(index, { type: change.target.value }),
                                disabled: busy,
                                'aria-label': t('coachPlanTypeLabel'),
                              },
                              typeOptions.map(type =>
                                h('option', { key: type, value: type }, type),
                              ),
                            ),
                          ),
                          h(
                            'label',
                            { className: 'igs-plan-field' },
                            h(
                              'span',
                              { className: 'igs-plan-field-label' },
                              t('coachPlanDurationLabel'),
                            ),
                            h('input', {
                              type: 'number',
                              className: 'igs-input igs-plan-input',
                              min: 1,
                              max: 600,
                              step: 5,
                              value:
                                event.duration_min === null || event.duration_min === undefined
                                  ? ''
                                  : event.duration_min,
                              onChange: change =>
                                updateEvent(index, {
                                  duration_min:
                                    change.target.value === '' ? null : Number(change.target.value),
                                }),
                              disabled: busy,
                              'aria-label': t('coachPlanDurationLabel'),
                            }),
                          ),
                        ),
                        h(
                          'label',
                          { className: 'igs-plan-field' },
                          h('span', { className: 'igs-plan-field-label' }, t('coachPlanNameLabel')),
                          h('input', {
                            type: 'text',
                            className: 'igs-input igs-plan-input',
                            value: event.name || '',
                            maxLength: 120,
                            onChange: change => updateEvent(index, { name: change.target.value }),
                            disabled: busy,
                            'aria-label': t('coachPlanNameLabel'),
                          }),
                        ),
                        h(
                          'label',
                          { className: 'igs-plan-field' },
                          h(
                            'span',
                            { className: 'igs-plan-field-label' },
                            t('coachPlanContentLabel'),
                          ),
                          h('textarea', {
                            className: 'igs-textarea igs-plan-textarea',
                            rows: 3,
                            value: event.description || '',
                            onChange: change =>
                              updateEvent(index, { description: change.target.value }),
                            disabled: busy,
                            'aria-label': t('coachPlanContentLabel'),
                          }),
                        ),
                        Array.isArray(event.steps) && event.steps.length
                          ? h(
                              'div',
                              { className: 'igs-plan-structured' },
                              h(Icon, { name: 'activity', size: 12 }),
                              h('span', null, t('coachPlanStructuredNote')),
                            )
                          : null,
                      ),
                    ),
                  ),
                ]
              : null,
          ),
          h(
            'div',
            { className: 'igs-modal-foot' },
            h(
              'button',
              {
                type: 'button',
                className: 'igs-btn igs-btn-ghost',
                onClick: onClose,
                disabled: busy,
              },
              plan.done ? t('coachPlanCloseDone') : t('coachPlanCancel'),
            ),
            !plan.loading && !plan.done && draft.length
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'igs-btn igs-btn-primary',
                    onClick: confirm,
                    disabled: busy,
                  },
                  plan.syncing ? h(Spinner) : h(Icon, { name: 'calendar', size: 15 }),
                  plan.syncing
                    ? t('coachPlanSyncing')
                    : tf(t, 'coachPlanConfirm', { n: draft.length }),
                )
              : null,
          ),
        ),
      );
    }
    function ModelSettingsCard({ t, model, onSave, initialOpen = false }) {
      const api = (model && model.api) || {};
      const defaults = (model && model.defaults) || {};
      const dsh = (model && model.dsh) || null;
      const modelOptions =
        Array.isArray(defaults.models) && defaults.models.length
          ? defaults.models
          : ['mimo-v2.6-pro', 'mimo-v2.6-flash', 'mimo-v2.6-pro-ultraspeed'];
      const [open, setOpen] = useState(initialOpen);
      const [mode, setMode] = useState(model && model.mode === 'api' ? 'api' : 'dsh');
      const [baseUrl, setBaseUrl] = useState(
        api.baseUrl || defaults.baseUrl || 'https://api.xiaomimimo.com/v1',
      );
      const [modelName, setModelName] = useState(
        api.model || defaults.model || 'mimo-v2.6-pro',
      );
      const [apiKey, setApiKey] = useState('');
      const [showKey, setShowKey] = useState(false);
      const [saving, setSaving] = useState(false);
      const [error, setError] = useState('');
      const [saved, setSaved] = useState(false);

      useEffect(() => {
        if (!model) return;
        setMode(model.mode === 'api' ? 'api' : 'dsh');
        const nextApi = model.api || {};
        const nextDefaults = model.defaults || {};
        setBaseUrl(
          nextApi.baseUrl || nextDefaults.baseUrl || 'https://api.xiaomimimo.com/v1',
        );
        setModelName(nextApi.model || nextDefaults.model || 'mimo-v2.6-pro');
      }, [model]);

      async function submit(event) {
        event.preventDefault();
        if (saving) return;
        setError('');
        setSaved(false);
        if (mode === 'api') {
          const trimmedBase = baseUrl.trim();
          if (!trimmedBase || !/^https?:\/\//i.test(trimmedBase)) {
            setError(t('coachModelInvalidUrl'));
            return;
          }
          if (!modelName.trim()) {
            setError(t('coachModelRequiredModel'));
            return;
          }
          if (!apiKey.trim() && !api.apiKeyConfigured) {
            setError(t('coachModelRequiredKey'));
            return;
          }
        }
        setSaving(true);
        try {
          await onSave({
            mode,
            baseUrl: baseUrl.trim(),
            model: modelName.trim(),
            apiKey: apiKey.trim(),
          });
          setApiKey('');
          setSaved(true);
        } catch (err) {
          setError((err && err.message) || t('coachModelSaveFailed'));
        } finally {
          setSaving(false);
        }
      }

      let summary = t('loading');
      if (model) {
        if (model.mode === 'api') {
          summary = `${t('coachModelSummaryApi')} · ${api.model || ''}${
            api.apiKeyConfigured ? '' : ` · ${t('coachModelSummaryKeyMissing')}`
          }`;
        } else {
          summary = `${t('coachModelSummaryDsh')}${
            dsh && dsh.model ? ` · ${dsh.model}` : ''
          }`;
        }
      }

      return h(
        'section',
        { className: 'igs-card igs-coach-model' },
        h(
          'div',
          { className: 'igs-coach-model-head' },
          h(
            'span',
            { className: 'igs-coach-model-icon', 'aria-hidden': true },
            h(Icon, { name: 'sliders', size: 18 }),
          ),
          h(
            'div',
            { className: 'igs-coach-model-main' },
            h('h2', { className: 'igs-coach-model-title' }, t('coachModelTitle')),
            h('div', { className: 'igs-coach-model-summary' }, summary),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'igs-btn igs-btn-ghost',
              'aria-expanded': open,
              onClick: () => {
                setOpen(value => !value);
                setError('');
                setSaved(false);
              },
            },
            open ? t('coachModelClose') : t('coachModelConfigure'),
          ),
        ),
        open
          ? h(
              'form',
              { className: 'igs-coach-model-form', onSubmit: submit },
              h(
                'div',
                { className: 'igs-field' },
                h('span', { className: 'igs-label' }, t('coachModelSourceLabel')),
                h(
                  'div',
                  {
                    className: 'igs-seg',
                    role: 'group',
                    'aria-label': t('coachModelSourceLabel'),
                  },
                  [
                    ['dsh', t('coachModelSourceDsh')],
                    ['api', t('coachModelSourceApi')],
                  ].map(([value, label]) =>
                    h(
                      'button',
                      {
                        key: value,
                        type: 'button',
                        className: 'igs-seg-btn',
                        'aria-pressed': mode === value,
                        onClick: () => {
                          setMode(value);
                          setError('');
                          setSaved(false);
                        },
                      },
                      label,
                    ),
                  ),
                ),
              ),
              mode === 'api'
                ? h(
                    React.Fragment,
                    null,
                    h(
                      'div',
                      { className: 'igs-field' },
                      h(
                        'label',
                        { className: 'igs-label', htmlFor: 'igs-coach-baseurl' },
                        t('coachModelBaseUrlLabel'),
                      ),
                      h('input', {
                        id: 'igs-coach-baseurl',
                        className: 'igs-input',
                        type: 'url',
                        value: baseUrl,
                        placeholder: 'https://api.xiaomimimo.com/v1',
                        onChange: event => setBaseUrl(event.target.value),
                        disabled: saving,
                        spellCheck: false,
                        autoComplete: 'off',
                      }),
                      h(
                        'p',
                        { className: 'igs-field-hint' },
                        t('coachModelBaseUrlHint'),
                      ),
                    ),
                    h(
                      'div',
                      { className: 'igs-field' },
                      h(
                        'label',
                        { className: 'igs-label', htmlFor: 'igs-coach-modelname' },
                        t('coachModelModelLabel'),
                      ),
                      h('input', {
                        id: 'igs-coach-modelname',
                        className: 'igs-input',
                        type: 'text',
                        value: modelName,
                        list: 'igs-coach-model-options',
                        placeholder: t('coachModelModelPlaceholder'),
                        onChange: event => setModelName(event.target.value),
                        disabled: saving,
                        spellCheck: false,
                        autoComplete: 'off',
                      }),
                      h(
                        'datalist',
                        { id: 'igs-coach-model-options' },
                        modelOptions.map(option =>
                          h('option', { key: option, value: option }),
                        ),
                      ),
                    ),
                    h(
                      'div',
                      { className: 'igs-field' },
                      h(
                        'div',
                        { className: 'igs-label-row' },
                        h(
                          'label',
                          { className: 'igs-label', htmlFor: 'igs-coach-apikey' },
                          t('coachModelKeyLabel'),
                        ),
                        h(
                          'a',
                          {
                            className: 'igs-link',
                            href: 'https://mimo.mi.com/platform/console/api-keys',
                            target: '_blank',
                            rel: 'noreferrer noopener',
                          },
                          t('coachModelGetKey'),
                          h(Icon, { name: 'external', size: 12 }),
                        ),
                      ),
                      h(
                        'div',
                        { className: 'igs-input-row' },
                        h('input', {
                          id: 'igs-coach-apikey',
                          className: 'igs-input igs-input-affix',
                          type: showKey ? 'text' : 'password',
                          value: apiKey,
                          placeholder: api.apiKeyConfigured
                            ? t('coachModelKeySavedPlaceholder')
                            : t('coachModelKeyPlaceholder'),
                          onChange: event => setApiKey(event.target.value),
                          disabled: saving,
                          autoComplete: 'off',
                          spellCheck: false,
                        }),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'igs-input-icon-btn',
                            title: t(showKey ? 'hideSecret' : 'showSecret'),
                            'aria-label': t(showKey ? 'hideSecret' : 'showSecret'),
                            onClick: () => setShowKey(value => !value),
                          },
                          h(Icon, { name: showKey ? 'eyeOff' : 'eye', size: 16 }),
                        ),
                      ),
                      h(
                        'p',
                        { className: 'igs-field-hint' },
                        t('coachModelKeyHint'),
                      ),
                    ),
                  )
                : h(
                    'p',
                    { className: 'igs-field-hint' },
                    t('coachModelDshHint'),
                  ),
              error
                ? h(
                    'div',
                    { className: 'igs-error', role: 'alert' },
                    h(Icon, { name: 'alert', size: 15 }),
                    h('span', null, error),
                  )
                : null,
              saved
                ? h(
                    'div',
                    { className: 'igs-success', role: 'status' },
                    h(Icon, { name: 'check', size: 15 }),
                    h('span', null, t('coachModelSaved')),
                  )
                : null,
              h(
                'div',
                { className: 'igs-coach-model-actions' },
                h(
                  'button',
                  {
                    type: 'submit',
                    className: 'igs-btn igs-btn-primary',
                    disabled: saving,
                  },
                  saving ? h(Spinner) : null,
                  saving ? t('coachModelSaving') : t('coachModelSave'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'igs-btn igs-btn-ghost',
                    disabled: saving,
                    onClick: () => {
                      setOpen(false);
                      setError('');
                      setApiKey('');
                      setSaved(false);
                    },
                  },
                  t('coachModelCancel'),
                ),
              ),
            )
          : null,
      );
    }

    function CoachPanel({ t, state, connect, disconnect }) {
      const intervalsConnected = Boolean(state && state.connected && state.connected.intervals);
      const [days, setDays] = useState(14);
      const [horizon, setHorizon] = useState(7);
      const [notes, setNotes] = useState('');
      const [error, setError] = useState('');
      const [modelInfo, setModelInfo] = useState(null);
      const [chatMessages, setChatMessages] = useState([]);
      const [chatSending, setChatSending] = useState(false);
      const [planSync, setPlanSync] = useState(null);

      useEffect(() => {
        if (!intervalsConnected) {
          setModelInfo(null);
          setChatMessages([]);
          setPlanSync(null);
          return undefined;
        }
        let cancelled = false;
        apiRequest('/coach/state')
          .then(data => {
            if (cancelled) return;
            setModelInfo(data.model || null);
            setChatMessages(Array.isArray(data.chat) ? data.chat : []);
            setError('');
          })
          .catch(err => {
            if (!cancelled) setError((err && err.message) || t('coachFailed'));
          });
        return () => {
          cancelled = true;
        };
      }, [intervalsConnected, t]);

      async function sendChat(text) {
        if (chatSending) return false;
        const trimmed = String(text || '').trim();
        if (!trimmed) return false;
        setError('');
        const optimistic = {
          id: `local-${Date.now()}`,
          role: 'user',
          text: trimmed,
          mode: 'question',
          createdAt: Date.now(),
        };
        setChatMessages(prev => [...prev, optimistic]);
        setChatSending(true);
        try {
          const data = await apiRequest('/coach/chat', {
            method: 'POST',
            body: {
              mode: 'question',
              question: trimmed,
              days: Number(days),
              horizon: Number(horizon),
              notes: notes.trim(),
              locale: localText('zh', 'en'),
            },
          });
          setChatMessages(Array.isArray(data.messages) ? data.messages : []);
          return true;
        } catch (err) {
          setError((err && err.message) || t('coachFailed'));
          setChatMessages(prev => prev.filter(message => message.id !== optimistic.id));
          return false;
        } finally {
          setChatSending(false);
        }
      }

      async function runQuickAction(mode) {
        if (chatSending) return;
        setError('');
        setChatSending(true);
        try {
          const data = await apiRequest('/coach/chat', {
            method: 'POST',
            body: {
              mode,
              question: '',
              days: Number(days),
              horizon: Number(horizon),
              notes: notes.trim(),
              locale: localText('zh', 'en'),
            },
          });
          setChatMessages(Array.isArray(data.messages) ? data.messages : []);
        } catch (err) {
          setError((err && err.message) || t('coachFailed'));
        } finally {
          setChatSending(false);
        }
      }

      async function resetChat() {
        if (chatSending) return;
        setError('');
        setChatSending(true);
        try {
          const data = await apiRequest('/coach/chat/reset', {
            method: 'POST',
            body: { locale: localText('zh', 'en') },
          });
          setChatMessages(Array.isArray(data.messages) ? data.messages : []);
        } catch (err) {
          setError((err && err.message) || t('coachFailed'));
        } finally {
          setChatSending(false);
        }
      }

      async function saveModel(config) {
        const data = await apiRequest('/coach/model', {
          method: 'POST',
          body: { ...config, locale: localText('zh', 'en') },
        });
        if (data.model) setModelInfo(data.model);
        return data;
      }

      async function requestPlanSync(message) {
        if (!message || !message.id || chatSending) return;
        if (planSync && (planSync.loading || planSync.syncing)) return;
        setError('');
        setPlanSync({
          messageId: message.id,
          loading: true,
          events: [],
          error: '',
          syncing: false,
          done: false,
        });
        try {
          const data = await apiRequest('/coach/plan/extract', {
            method: 'POST',
            body: { messageId: message.id, locale: localText('zh', 'en') },
          });
          setPlanSync({
            messageId: message.id,
            loading: false,
            events: Array.isArray(data.events) ? data.events : [],
            error: '',
            syncing: false,
            done: false,
          });
        } catch (err) {
          setPlanSync({
            messageId: message.id,
            loading: false,
            events: [],
            error: (err && err.message) || t('coachFailed'),
            syncing: false,
            done: false,
          });
        }
      }

      async function confirmPlanSync(editedEvents) {
        if (!planSync || planSync.loading || planSync.syncing || planSync.done) return;
        const events = Array.isArray(editedEvents)
          ? editedEvents
          : Array.isArray(planSync.events)
            ? planSync.events
            : [];
        if (!events.length) return;
        setPlanSync(prev => ({ ...prev, events, syncing: true, error: '' }));
        try {
          const data = await apiRequest('/coach/plan/sync', {
            method: 'POST',
            body: {
              messageId: planSync.messageId,
              events,
              locale: localText('zh', 'en'),
            },
          });
          setPlanSync(prev => ({
            ...prev,
            syncing: false,
            done: true,
            error: '',
            syncedCount: Number(data.count) || 0,
          }));
        } catch (err) {
          setPlanSync(prev => ({
            ...prev,
            syncing: false,
            done: false,
            error: (err && err.message) || t('coachFailed'),
          }));
        }
      }

      function closePlanSync() {
        if (planSync && (planSync.loading || planSync.syncing)) return;
        setPlanSync(null);
      }

      if (!intervalsConnected) {
        return h(
          React.Fragment,
          null,
          h(
            'section',
            { className: 'igs-coach-intro' },
            h(
              'span',
              { className: 'igs-coach-intro-icon', 'aria-hidden': true },
              h(Icon, { name: 'spark', size: 24 }),
            ),
            h(
              'div',
              { className: 'igs-coach-intro-text' },
              h('h2', { className: 'igs-coach-intro-title' }, t('coachIntroTitle')),
              h('p', { className: 'igs-coach-intro-desc' }, t('coachIntroDesc')),
            ),
          ),
          h(ConnectCard, {
            t,
            provider: 'intervals',
            connected: false,
            account: null,
            onConnect: connect,
            onDisconnect: disconnect,
          }),
          h(
            'div',
            { className: 'igs-footnote' },
            h(Icon, { name: 'shield', size: 14 }),
            h('span', null, t('coachDisclaimer')),
          ),
        );
      }

      const daysOptions = [7, 14, 21, 28].map(value => ({
        value: String(value),
        label: tf(t, 'coachDaysOption', { n: value }),
      }));
      const horizonOptions = [7, 14].map(value => ({
        value: String(value),
        label: tf(t, 'coachHorizonOption', { n: value }),
      }));
      const quickActions = [
        {
          mode: 'analysis',
          icon: 'activity',
          title: t('coachActionAnalysisTitle'),
          desc: t('coachActionAnalysisDesc'),
        },
        {
          mode: 'training',
          icon: 'calendar',
          title: t('coachActionTrainingTitle'),
          desc: t('coachActionTrainingDesc'),
        },
        {
          mode: 'strength',
          icon: 'dumbbell',
          title: t('coachActionStrengthTitle'),
          desc: t('coachActionStrengthDesc'),
        },
        {
          mode: 'recovery',
          icon: 'moon',
          title: t('coachActionRecoveryTitle'),
          desc: t('coachActionRecoveryDesc'),
        },
      ];
      const busy = chatSending;

      return h(
        React.Fragment,
        null,
        h(ModelSettingsCard, { t, model: modelInfo, onSave: saveModel }),
        h(
          'section',
          { className: 'igs-coach-toolbar' },
          h(SelectField, {
            id: 'igs-coach-days',
            label: t('coachDaysLabel'),
            value: String(days),
            options: daysOptions,
            onChange: value => setDays(Number(value)),
            disabled: busy,
          }),
          h(SelectField, {
            id: 'igs-coach-horizon',
            label: t('coachHorizonLabel'),
            value: String(horizon),
            options: horizonOptions,
            onChange: value => setHorizon(Number(value)),
            disabled: busy,
          }),
          h(
            'div',
            { className: 'igs-field' },
            h(
              'label',
              { className: 'igs-label', htmlFor: 'igs-coach-notes' },
              t('coachNotesLabel'),
            ),
            h('textarea', {
              id: 'igs-coach-notes',
              className: 'igs-textarea',
              rows: 2,
              value: notes,
              placeholder: t('coachNotesPlaceholder'),
              onChange: event => setNotes(event.target.value),
              disabled: busy,
            }),
          ),
        ),
        error
          ? h(
              'div',
              { className: 'igs-error igs-banner', role: 'alert' },
              h(Icon, { name: 'alert', size: 16 }),
              h('span', { className: 'igs-banner-text' }, error),
              h(
                'button',
                {
                  type: 'button',
                  className: 'igs-icon-btn igs-banner-close',
                  'aria-label': t('dismiss'),
                  title: t('dismiss'),
                  onClick: () => setError(''),
                },
                h(Icon, { name: 'close', size: 14 }),
              ),
            )
          : null,
        h(CoachChat, {
          t,
          messages: chatMessages,
          sending: chatSending,
          disabled: false,
          onSend: sendChat,
          onReset: resetChat,
          quickActions,
          onQuickAction: runQuickAction,
          onSyncMessage: requestPlanSync,
        }),
        h(PlanSyncDialog, {
          t,
          plan: planSync,
          onClose: closePlanSync,
          onConfirm: confirmPlanSync,
        }),
        h(
          'div',
          { className: 'igs-footnote' },
          h(Icon, { name: 'shield', size: 14 }),
          h('span', null, t('coachDisclaimer')),
        ),
      );
    }

    const COURSE_CATEGORY_LABELS = {
      recovery: '恢复', endurance: '耐力', tempo: '节奏', sweetspot: '甜区',
      threshold: '阈值', vo2max: 'VO2max', anaerobic: '无氧', sprint: '冲刺',
      test: '测试', other: '其他', custom: '自定义',
    };
    const COURSE_TAG_LABELS = Object.assign({}, COURSE_CATEGORY_LABELS, {
      interval: '间歇', base: '基础', build: '进阶', specialty: '专项',
      polarized: '两极化', 'over-under': 'Over-Under', hill: '爬坡',
      general: '综合', sufferfest: 'Sufferfest', zwift: 'Zwift',
    });
    const COURSE_DURATION_FILTERS = [
      { id: 'short', label: '< 60m' }, { id: 'medium', label: '60–90m' },
      { id: 'long', label: '90–120m' }, { id: 'extralong', label: '120m+' },
    ];
    const COURSE_INTENSITY_FILTERS = [
      { id: 'easy', label: '轻松' }, { id: 'medium', label: '中等' }, { id: 'hard', label: '高强度' },
    ];
    const COURSE_BLOCK_TYPES = [
      ['warmup', '热身'], ['steady', '稳态'], ['ramp', '渐进'], ['cooldown', '冷身'], ['free', '自由骑'],
    ];
    const COURSE_ZONES = [
      { key: 'recovery', label: '恢复', max: 55, color: '#64748B' },
      { key: 'endurance', label: '耐力', max: 75, color: '#3B82F6' },
      { key: 'tempo', label: '节奏', max: 88, color: '#22C55E' },
      { key: 'sweetspot', label: '甜区', max: 95, color: '#EAB308' },
      { key: 'threshold', label: '阈值', max: 105, color: '#F97316' },
      { key: 'vo2max', label: 'VO2max', max: 120, color: '#EF4444' },
      { key: 'anaerobic', label: '无氧', max: Infinity, color: '#9333EA' },
    ];

    function courseDurationKey(seconds) {
      const value = Number(seconds) || 0;
      if (value < 3600) return 'short';
      if (value < 5400) return 'medium';
      if (value < 7200) return 'long';
      return 'extralong';
    }

    function courseIntensityKey(percent) {
      const value = Number(percent) || 0;
      if (value < 55) return 'easy';
      if (value < 85) return 'medium';
      return 'hard';
    }

    function courseFmtDuration(totalSeconds) {
      const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
      const hours = Math.floor(sec / 3600);
      const minutes = Math.floor((sec % 3600) / 60);
      const seconds = sec % 60;
      if (hours > 0) return minutes ? `${hours} 小时 ${minutes} 分` : `${hours} 小时`;
      if (minutes > 0) return seconds ? `${minutes} 分 ${seconds} 秒` : `${minutes} 分钟`;
      return `${seconds} 秒`;
    }

    function courseBlockClock(totalSeconds) {
      const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
      const hours = Math.floor(sec / 3600);
      const minutes = Math.floor((sec % 3600) / 60);
      const seconds = sec % 60;
      return hours > 0
        ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        : `${minutes}:${String(seconds).padStart(2, '0')}`;
    }

    function courseZoneMeta(percent) {
      const pct = Number(percent);
      if (!Number.isFinite(pct)) return null;
      return COURSE_ZONES.find(zone => pct < zone.max) || COURSE_ZONES[COURSE_ZONES.length - 1];
    }

    function courseZoneFill(percent) {
      const zone = courseZoneMeta(percent);
      return zone ? zone.color : '#64748B';
    }

    function courseZoneLabel(percent) {
      const zone = courseZoneMeta(percent);
      return zone ? zone.label : '—';
    }

    function courseTagLabel(id) {
      return COURSE_TAG_LABELS[id] || COURSE_TAG_LABELS[String(id).toLowerCase()] || id;
    }

    function courseSplitTags(text) {
      const out = [];
      for (const part of String(text || '').split(/[,，]/g)) {
        const value = part.trim();
        if (value && !out.includes(value)) out.push(value);
      }
      return out;
    }

    function courseDraftFrom(course) {
      return {
        ...course,
        tagsText: (course.tags || []).join(', '),
        intensityTagsText: (course.intensityTags || []).join(', '),
      };
    }

    function courseBarsFromBlocks(blocks) {
      return (blocks || []).map(block =>
        block.type === 'free'
          ? [Number(block.durationSeconds) || 0, null, null]
          : [
              Number(block.durationSeconds) || 0,
              Number(block.ftpPercentStart) || 0,
              Number(block.ftpPercentEnd) || 0,
            ],
      );
    }

    function courseWattsAt(percent, ftpWatts) {
      const pct = Number(percent);
      const ftp = Number(ftpWatts);
      if (!Number.isFinite(pct) || !Number.isFinite(ftp) || ftp <= 0) return null;
      return Math.round((pct / 100) * ftp);
    }

    function CourseProfile({ bars, height = 58, ftpWatts = null, detailed = false }) {
      const list = Array.isArray(bars) ? bars : [];
      const [hoverIndex, setHoverIndex] = useState(-1);
      const total = list.reduce((sum, bar) => sum + (Number(bar && bar[0]) || 0), 0);
      if (!total) {
        return h('div', { className: 'igs-course-profile-empty', style: { height } });
      }
      const ftp = Number(ftpWatts);
      const hasFtp = Number.isFinite(ftp) && ftp > 0;
      const maxPct = Math.max(
        100,
        ...list.map(bar => Number(bar && bar[2]) || Number(bar && bar[1]) || 0),
      ) + 5;
      const W = 100;
      const H = 34;
      let cursor = 0;
      const shapes = [];
      const hitAreas = [];
      const centers = [];
      list.forEach((bar, index) => {
        const duration = Number(bar[0]) || 0;
        if (duration <= 0) return;
        const slotX = cursor;
        const slotWidth = (duration / total) * W;
        cursor += slotWidth;
        centers[index] = ((slotX + slotWidth / 2) / W) * 100;
        const gap = slotWidth > 1 ? 0.28 : 0;
        const x = slotX + gap / 2;
        const width = Math.max(slotWidth - gap, 0.04);
        const low = bar[1];
        const high = bar[2];
        const isFree = low === null || high === null || low === undefined || high === undefined;
        const active = hoverIndex === index;
        const barClass = `igs-course-profile-bar${active ? ' is-hovered' : ''}`;
        hitAreas.push(
          h('rect', {
            key: `hit-${index}`, x: slotX, y: 0, width: slotWidth, height: H,
            fill: 'transparent', style: { pointerEvents: 'all' },
            onMouseEnter: () => setHoverIndex(index),
          }),
        );
        if (isFree) {
          shapes.push(
            h('rect', {
              key: index, className: barClass, x, y: 3, width, height: H - 5, rx: 0.35,
              fill: '#CBD5E1', opacity: 0.9,
            }),
          );
          return;
        }
        const y1 = H - 2 - (Number(low) / maxPct) * (H - 4);
        const y2 = H - 2 - (Number(high) / maxPct) * (H - 4);
        const points = `${x.toFixed(3)},${y1.toFixed(3)} ${(x + width).toFixed(3)},${y2.toFixed(3)} ${(x + width).toFixed(3)},${H - 1} ${x.toFixed(3)},${H - 1}`;
        const zone = courseZoneMeta((Number(low) + Number(high)) / 2) || COURSE_ZONES[0];
        shapes.push(
          h('polygon', {
            key: index, className: barClass, points,
            fill: zone.color,
          }),
        );
      });

      const activeIndex = hoverIndex >= 0 && hoverIndex < list.length ? hoverIndex : -1;
      let tooltip = null;
      if (activeIndex >= 0) {
        const bar = list[activeIndex];
        const duration = Number(bar[0]) || 0;
        const isFree =
          bar[1] === null || bar[2] === null || bar[1] === undefined || bar[2] === undefined;
        const low = Number(bar[1]);
        const high = Number(bar[2]);
        const zone = isFree ? null : courseZoneMeta((low + high) / 2);
        const color = isFree ? '#CBD5E1' : (zone && zone.color) || '#64748B';
        const title = isFree ? '自由骑' : (zone && zone.label) || '—';
        let pctText = '—';
        let wattsText = '无目标';
        if (!isFree) {
          const fmtPct = value => `${Math.round(Number(value) * 10) / 10}%`;
          const same = Math.abs(low - high) < 0.05;
          const wattsStart = courseWattsAt(low, ftp);
          const wattsEnd = courseWattsAt(high, ftp);
          pctText = same ? `${fmtPct(low)} FTP` : `${fmtPct(low)} → ${fmtPct(high)}`;
          wattsText = hasFtp
            ? same
              ? `${wattsStart} W`
              : `${wattsStart} → ${wattsEnd} W`
            : '— W';
        }
        const center = Number.isFinite(centers[activeIndex]) ? centers[activeIndex] : 50;
        tooltip = h(
          'div',
          {
            className: `igs-course-profile-tip${detailed ? ' is-detailed' : ''}`,
            style: { left: `clamp(104px, ${center.toFixed(1)}%, calc(100% - 104px))` },
            role: detailed ? 'status' : undefined,
            'aria-live': detailed ? 'polite' : undefined,
          },
          h(
            'div',
            { className: 'igs-course-profile-tip-head' },
            h('i', { style: { background: color } }),
            h('strong', null, title),
            h('span', null, courseBlockClock(duration)),
          ),
          h(
            'div',
            { className: 'igs-course-profile-tip-data' },
            h('div', null, h('span', null, 'FTP 比例'), h('strong', null, pctText)),
            h('div', null, h('span', null, '实际功率'), h('strong', null, wattsText)),
          ),
        );
      }

      const handleKeyDown = detailed
        ? event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(event.key)) return;
            event.preventDefault();
            if (event.key === 'Escape') {
              setHoverIndex(-1);
              return;
            }
            const count = list.length;
            if (!count) return;
            setHoverIndex(previous => {
              const current = previous >= 0 && previous < count ? previous : 0;
              if (event.key === 'Home') return 0;
              if (event.key === 'End') return count - 1;
              if (event.key === 'ArrowLeft') return (current - 1 + count) % count;
              return (current + 1) % count;
            });
          }
        : undefined;

      return h(
        'div',
        { className: 'igs-course-profile-wrap' },
        h(
          'svg',
          {
            className: `igs-course-profile${activeIndex >= 0 ? ' is-hovering' : ''}`,
            viewBox: `0 0 ${W} ${H}`,
            preserveAspectRatio: 'none',
            style: { height },
            role: detailed ? 'img' : undefined,
            'aria-hidden': detailed ? undefined : true,
            'aria-label': detailed
              ? '训练曲线：悬停色块或用左右方向键，查看该段的 FTP 比例、实际功率和持续时间。'
              : undefined,
            tabIndex: detailed ? 0 : undefined,
            onMouseLeave: () => setHoverIndex(-1),
            onFocus: detailed ? () => setHoverIndex(previous => (previous >= 0 ? previous : 0)) : undefined,
            onBlur: detailed ? () => setHoverIndex(-1) : undefined,
            onKeyDown: handleKeyDown,
          },
          shapes,
          hitAreas,
        ),
        tooltip,
      );
    }

    function CourseLibrary({ t, igConnected, intervalsConnected, sport }) {
      const [catalog, setCatalog] = useState(null);
      const [loading, setLoading] = useState(true);
      const [loadError, setLoadError] = useState('');
      const [query, setQuery] = useState('');
      const [durationFilters, setDurationFilters] = useState([]);
      const [intensityFilters, setIntensityFilters] = useState([]);
      const [tagFilters, setTagFilters] = useState([]);
      const [sortMode, setSortMode] = useState('default');
      const [visibleCount, setVisibleCount] = useState(48);
      const [selected, setSelected] = useState([]);
      const [forceSync, setForceSync] = useState(false);
      const [syncJob, setSyncJob] = useState(null);
      const [syncStarting, setSyncStarting] = useState(false);
      const [syncError, setSyncError] = useState('');
      const [toast, setToast] = useState('');
      const [toolError, setToolError] = useState('');
      const [exporting, setExporting] = useState(false);
      const [detailId, setDetailId] = useState(null);
      const [detailLoading, setDetailLoading] = useState(false);
      const [editing, setEditing] = useState(null);
      const [detailError, setDetailError] = useState('');
      const [saving, setSaving] = useState(false);
      const [ftpWatts, setFtpWatts] = useState(null);
      const [ftpStatus, setFtpStatus] = useState(intervalsConnected ? 'loading' : 'disconnected');

      const refreshCatalog = useCallback(async () => {
        try {
          const data = await apiRequest('/courses');
          setCatalog(data);
          setLoadError('');
          return true;
        } catch (err) {
          setLoadError((err && err.message) || String(err));
          return false;
        }
      }, []);

      useEffect(() => {
        let alive = true;
        setLoading(true);
        apiRequest('/courses')
          .then(data => { if (alive) { setCatalog(data); setLoadError(''); } })
          .catch(err => { if (alive) setLoadError((err && err.message) || String(err)); })
          .finally(() => { if (alive) setLoading(false); });
        apiRequest('/jobs')
          .then(data => {
            if (!alive) return;
            const latest = (data.jobs || []).find(job => job.type === 'courses');
            if (latest) setSyncJob(latest);
          })
          .catch(() => {});
        return () => { alive = false; };
      }, []);

      useEffect(() => {
        let alive = true;
        if (!intervalsConnected) {
          setFtpWatts(null);
          setFtpStatus('disconnected');
          return undefined;
        }
        setFtpStatus('loading');
        const params = new URLSearchParams();
        if (sport) params.set('sport', sport);
        apiRequest(`/athlete-ftp?${params.toString()}`)
          .then(data => {
            if (!alive) return;
            const value = Number(data && data.ftp);
            if (Number.isFinite(value) && value > 0) {
              setFtpWatts(value);
              setFtpStatus('ready');
            } else {
              setFtpWatts(null);
              setFtpStatus('missing');
            }
          })
          .catch(() => {
            if (!alive) return;
            setFtpWatts(null);
            setFtpStatus('missing');
          });
        return () => { alive = false; };
      }, [intervalsConnected, sport]);

      useEffect(() => {
        const job = syncJob;
        if (!job || job.status !== 'running') return undefined;
        let stopped = false;
        const tick = async () => {
          try {
            const data = await apiRequest(`/jobs/${encodeURIComponent(job.id)}`);
            if (!stopped) setSyncJob(data.job);
          } catch (err) {
            if (!stopped) setSyncError((err && err.message) || String(err));
          }
        };
        tick();
        const timer = setInterval(tick, 700);
        return () => { stopped = true; clearInterval(timer); };
      }, [syncJob && syncJob.id, syncJob && syncJob.status]);

      useEffect(() => {
        if (!syncJob || syncJob.status === 'running') return;
        refreshCatalog();
        if (syncJob.status === 'succeeded') {
          setSelected([]);
          setForceSync(false);
        }
      }, [syncJob && syncJob.id, syncJob && syncJob.status, refreshCatalog]);

      useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(''), 5000);
        return () => clearTimeout(timer);
      }, [toast]);

      const counts = React.useMemo(() => {
        const duration = {};
        const intensity = {};
        const tags = {};
        for (const course of (catalog && catalog.courses) || []) {
          const dk = courseDurationKey(course.durationSeconds);
          const ik = courseIntensityKey(course.normalizedPowerFtpPercent);
          duration[dk] = (duration[dk] || 0) + 1;
          intensity[ik] = (intensity[ik] || 0) + 1;
          const ids = new Set([...(course.tags || []), course.category]);
          for (const id of ids) tags[id] = (tags[id] || 0) + 1;
        }
        return { duration, intensity, tags };
      }, [catalog]);

      const tagIds = React.useMemo(
        () => Object.keys(counts.tags).sort((a, b) => counts.tags[b] - counts.tags[a] || a.localeCompare(b)),
        [counts],
      );

      const filtered = React.useMemo(() => {
        if (!catalog) return [];
        const needle = query.trim().toLowerCase();
        let list = (catalog.courses || []).filter(course => {
          if (needle) {
            const haystack = `${course.name} ${course.description || ''} ${course.id} ${course.category} ${(course.tags || []).join(' ')} ${(course.intensityTags || []).join(' ')}`.toLowerCase();
            if (!haystack.includes(needle)) return false;
          }
          if (durationFilters.length && !durationFilters.includes(courseDurationKey(course.durationSeconds))) return false;
          if (intensityFilters.length && !intensityFilters.includes(courseIntensityKey(course.normalizedPowerFtpPercent))) return false;
          if (tagFilters.length) {
            const own = new Set([...(course.tags || []), course.category]);
            if (!tagFilters.some(tag => own.has(tag))) return false;
          }
          return true;
        });
        if (sortMode === 'duration-asc') list = list.slice().sort((a, b) => a.durationSeconds - b.durationSeconds);
        else if (sortMode === 'duration-desc') list = list.slice().sort((a, b) => b.durationSeconds - a.durationSeconds);
        else if (sortMode === 'intensity-desc') list = list.slice().sort((a, b) => b.normalizedPowerFtpPercent - a.normalizedPowerFtpPercent);
        else if (sortMode === 'intensity-asc') list = list.slice().sort((a, b) => a.normalizedPowerFtpPercent - b.normalizedPowerFtpPercent);
        else if (sortMode === 'name') list = list.slice().sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'));
        return list;
      }, [catalog, query, durationFilters, intensityFilters, tagFilters, sortMode]);

      const selectedSet = React.useMemo(() => new Set(selected), [selected]);
      const visibleCourses = filtered.slice(0, visibleCount);
      const anyFilter = Boolean(query.trim() || durationFilters.length || intensityFilters.length || tagFilters.length);
      const syncing = syncStarting || Boolean(syncJob && syncJob.status === 'running');
      const allFilteredSelected = filtered.length > 0 && filtered.every(course => selectedSet.has(course.id));

      const resetVisible = () => setVisibleCount(48);
      const toggleFrom = (setter, id) => {
        setter(prev => (prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]));
        resetVisible();
      };
      const clearFilters = () => {
        setQuery('');
        setDurationFilters([]);
        setIntensityFilters([]);
        setTagFilters([]);
        setSortMode('default');
        resetVisible();
      };
      const toggleSelect = id => {
        setSelected(prev => (prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]));
      };
      const toggleSelectFiltered = () => {
        const ids = filtered.map(course => course.id);
        if (!ids.length) return;
        if (allFilteredSelected) {
          const drop = new Set(ids);
          setSelected(prev => prev.filter(id => !drop.has(id)));
        } else {
          setSelected(prev => [...new Set([...prev, ...ids])]);
        }
      };

      const startSync = useCallback(async ids => {
        const cleanIds = [...new Set(ids || [])].filter(Boolean);
        if (!cleanIds.length || syncStarting) return;
        if (!igConnected) {
          setSyncError('请先在「训练同步」页连接 iGPSPORT，再同步课程。');
          return;
        }
        setSyncStarting(true);
        setSyncError('');
        try {
          const data = await apiRequest('/jobs', {
            method: 'POST',
            body: {
              type: 'courses',
              locale: localText('zh', 'en'),
              options: { courseIds: cleanIds, force: forceSync },
            },
          });
          setSyncJob(data.job);
        } catch (err) {
          setSyncError((err && err.message) || String(err));
        } finally {
          setSyncStarting(false);
        }
      }, [forceSync, igConnected, syncStarting]);

      const exportLibrary = async () => {
        if (exporting) return;
        setExporting(true);
        setToolError('');
        try {
          const data = await apiRequest('/courses/export', { method: 'POST', body: {} });
          setToast(`已导出 ${data.count} 门课程，包含你的本地修改：${data.file}`);
        } catch (err) {
          setToolError((err && err.message) || String(err));
        } finally {
          setExporting(false);
        }
      };

      const openCourse = useCallback(async id => {
        setDetailId(id);
        setDetailError('');
        setDetailLoading(true);
        setEditing(null);
        try {
          const data = await apiRequest(`/courses/${encodeURIComponent(id)}`);
          setEditing({ original: data.course, draft: courseDraftFrom(data.course), dirty: false });
        } catch (err) {
          setDetailError((err && err.message) || String(err));
        } finally {
          setDetailLoading(false);
        }
      }, []);

      const backToList = () => {
        if (editing && editing.dirty && !window.confirm('有尚未保存的修改，确定返回课程列表吗？')) return;
        setEditing(null);
        setDetailId(null);
        setDetailError('');
      };

      const patchDraft = patch => {
        setEditing(prev => (prev ? { ...prev, dirty: true, draft: { ...prev.draft, ...patch } } : prev));
      };

      const updateBlocks = updater => {
        setEditing(prev => {
          if (!prev) return prev;
          const next = updater(prev.draft.blocks || []);
          return next === null ? prev : { ...prev, dirty: true, draft: { ...prev.draft, blocks: next } };
        });
      };

      const patchBlock = (index, patch) => {
        updateBlocks(blocks => blocks.map((block, i) => (i === index ? { ...block, ...patch } : block)));
      };

      const changeBlockType = (index, type) => {
        updateBlocks(blocks => blocks.map((block, i) => {
          if (i !== index) return block;
          const next = { ...block, type };
          if (type === 'free') {
            delete next.ftpPercentStart;
            delete next.ftpPercentEnd;
            delete next.ftpPercentAvg;
          } else {
            if (!Number.isFinite(Number(next.ftpPercentStart))) next.ftpPercentStart = 75;
            if (!Number.isFinite(Number(next.ftpPercentEnd))) next.ftpPercentEnd = next.ftpPercentStart;
            if (type === 'steady') {
              next.ftpPercentEnd = next.ftpPercentStart;
              next.ftpPercentAvg = next.ftpPercentStart;
            } else {
              next.ftpPercentAvg = Math.round(((Number(next.ftpPercentStart) + Number(next.ftpPercentEnd)) / 2) * 10) / 10;
            }
          }
          return next;
        }));
      };

      const patchBlockPower = (index, field, rawValue) => {
        const value = Number(rawValue);
        updateBlocks(blocks => blocks.map((block, i) => {
          if (i !== index) return block;
          const next = { ...block };
          const num = Number.isFinite(value) ? value : 0;
          if (block.type === 'steady') {
            next.ftpPercentStart = num;
            next.ftpPercentEnd = num;
            next.ftpPercentAvg = num;
          } else {
            if (field === 'start') next.ftpPercentStart = num;
            else next.ftpPercentEnd = num;
            next.ftpPercentAvg = Math.round(((Number(next.ftpPercentStart) || 0) + (Number(next.ftpPercentEnd) || 0)) * 5) / 10;
          }
          return next;
        }));
      };

      const moveBlock = (index, delta) => {
        updateBlocks(blocks => {
          const target = index + delta;
          if (target < 0 || target >= blocks.length) return null;
          const next = blocks.slice();
          [next[index], next[target]] = [next[target], next[index]];
          return next;
        });
      };

      const duplicateBlock = index => updateBlocks(blocks => {
        const next = blocks.slice();
        next.splice(index + 1, 0, { ...blocks[index] });
        return next;
      });

      const removeBlock = index => updateBlocks(blocks => {
        if (blocks.length <= 1) return null;
        return blocks.filter((_, i) => i !== index);
      });

      const addBlock = () => updateBlocks(blocks => [
        ...blocks,
        { type: 'steady', durationSeconds: 300, ftpPercentStart: 75, ftpPercentEnd: 75, ftpPercentAvg: 75 },
      ]);

      const saveEditing = async () => {
        if (!editing || saving) return null;
        setSaving(true);
        setDetailError('');
        const d = editing.draft;
        const payload = {
          name: d.name,
          description: d.description,
          category: d.category,
          author: d.author || '',
          sportType: d.sportType || 'bike',
          normalizedPowerFtpPercent: Number(d.normalizedPowerFtpPercent),
          tags: courseSplitTags(d.tagsText),
          intensityTags: courseSplitTags(d.intensityTagsText),
          blocks: (d.blocks || []).map(block => ({
            type: block.type,
            durationSeconds: Math.trunc(Number(block.durationSeconds)),
            ...(block.type === 'free'
              ? {}
              : {
                  ftpPercentStart: Number(block.ftpPercentStart),
                  ftpPercentEnd: Number(block.ftpPercentEnd),
                }),
          })),
        };
        try {
          const data = await apiRequest(`/courses/${encodeURIComponent(editing.original.id)}`, {
            method: 'PUT',
            body: { course: payload },
          });
          setEditing({ original: data.course, draft: courseDraftFrom(data.course), dirty: false });
          await refreshCatalog();
          setToast('修改已保存到本地自定义课程文件。');
          return data.course;
        } catch (err) {
          setDetailError((err && err.message) || String(err));
          return null;
        } finally {
          setSaving(false);
        }
      };

      const resetEditing = async () => {
        if (!editing || !editing.original.hasOriginal || !editing.original.edited) return;
        if (!window.confirm('确定放弃本地修改并恢复原版课程吗？')) return;
        setSaving(true);
        setDetailError('');
        try {
          const data = await apiRequest(`/courses/${encodeURIComponent(editing.original.id)}/reset`, {
            method: 'POST',
            body: {},
          });
          setEditing({ original: data.course, draft: courseDraftFrom(data.course), dirty: false });
          await refreshCatalog();
          setToast('已恢复原版课程。');
        } catch (err) {
          setDetailError((err && err.message) || String(err));
        } finally {
          setSaving(false);
        }
      };

      const duplicateEditing = async () => {
        if (!editing || saving) return;
        setSaving(true);
        setDetailError('');
        try {
          let source = editing.original;
          if (editing.dirty) {
            source = await saveEditing();
            if (!source) return;
          }
          const data = await apiRequest(`/courses/${encodeURIComponent(editing.original.id)}/duplicate`, {
            method: 'POST',
            body: { name: `${editing.draft.name}（副本）` },
          });
          setDetailId(data.course.id);
          setEditing({ original: data.course, draft: courseDraftFrom(data.course), dirty: false });
          await refreshCatalog();
          setToast('已复制为一门可独立编辑的本地课程。');
        } catch (err) {
          setDetailError((err && err.message) || String(err));
        } finally {
          setSaving(false);
        }
      };

      const deleteEditing = async () => {
        if (!editing || editing.original.hasOriginal) return;
        if (!window.confirm(`确定删除自建课程「${editing.original.name}」吗？`)) return;
        setSaving(true);
        setDetailError('');
        try {
          await apiRequest(`/courses/${encodeURIComponent(editing.original.id)}`, { method: 'DELETE' });
          setEditing(null);
          setDetailId(null);
          await refreshCatalog();
          setToast('已删除自建课程。');
        } catch (err) {
          setDetailError((err && err.message) || String(err));
        } finally {
          setSaving(false);
        }
      };

      if (detailId) {
        if (detailLoading && !editing) {
          return h(
            'div',
            { className: 'igs-card igs-course-editor-loading' },
            h(Spinner, { size: 18 }),
            h('span', null, '正在读取课程详情…'),
          );
        }
        if (!editing) {
          return h(
            'div',
            { className: 'igs-course-editor-card', role: 'alert' },
            h('div', { className: 'igs-error' },
              h(Icon, { name: 'alert', size: 15 }),
              h('span', null, detailError || '课程详情读取失败。'),
            ),
            h(
              'div',
              null,
              h('button', { type: 'button', className: 'igs-btn igs-btn-ghost', onClick: backToList }, '← 返回课程库'),
            ),
          );
        }
        const d = editing.draft;
        const blocks = d.blocks || [];
        const editDuration = blocks.reduce((sum, block) => sum + (Number(block.durationSeconds) || 0), 0);
        const editBars = courseBarsFromBlocks(blocks);
        const original = editing.original;
      const syncingNow = syncing;
      const ftpReady = ftpStatus === 'ready' && Boolean(ftpWatts);
      const ftpHint = ftpReady
        ? `按 FTP ${ftpWatts} W 换算实际功率。悬停或用方向键查看每段；修改仅保存在本地 custom。`
        : ftpStatus === 'loading'
          ? '正在读取 intervals.icu FTP… 悬停曲线可先查看 %FTP 与持续时间。'
          : ftpStatus === 'missing'
            ? '未读取到 FTP，实际功率暂显示 — W；悬停可查看 %FTP 与持续时间。'
            : '连接 intervals.icu 后可按 FTP 换算实际功率；悬停曲线可查看 %FTP 与持续时间。';
        return h(
          React.Fragment,
          null,
          h(
            'div',
            { className: 'igs-course-editor-bar' },
            h(
              'button',
              { type: 'button', className: 'igs-btn igs-btn-ghost', onClick: backToList },
              '← 返回课程库',
            ),
            h(
              'div',
              { className: 'igs-course-editor-heading' },
              h('h2', { className: 'igs-course-heading' }, original.origin === 'source' ? '课程详情' : '编辑课程'),
              h('span', { className: 'igs-course-id' }, original.id),
            ),
            h(
              'div',
              { className: 'igs-course-editor-actions' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'igs-btn igs-btn-ghost',
                  disabled:
                    saving ||
                    !igConnected ||
                    editing.dirty ||
                    syncingNow ||
                    Boolean(original.sync && original.sync.status === 'synced'),
                  title: editing.dirty ? '请先保存修改，再同步到 iGPSPORT' : undefined,
                  onClick: () => startSync([original.id]),
                },
                syncingNow ? h(Spinner, { size: 14 }) : h(Icon, { name: 'bike', size: 15 }),
                syncingNow
                  ? '同步中…'
                  : original.sync && original.sync.status === 'synced'
                    ? '✓ 已同步到 iGPSPORT'
                    : original.sync && original.sync.status === 'modified'
                      ? '同步修改到 iGPSPORT'
                      : '同步到 iGPSPORT',
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'igs-btn igs-btn-ghost',
                  disabled: saving,
                  onClick: duplicateEditing,
                },
                '复制为新课程',
              ),
              original.hasOriginal && original.edited
                ? h(
                    'button',
                    { type: 'button', className: 'igs-btn igs-btn-ghost', disabled: saving, onClick: resetEditing },
                    '恢复原版',
                  )
                : null,
              !original.hasOriginal
                ? h(
                    'button',
                    { type: 'button', className: 'igs-btn igs-btn-ghost', disabled: saving, onClick: deleteEditing },
                    '删除自建课程',
                  )
                : null,
              h(
                'button',
                { type: 'button', className: 'igs-btn igs-btn-primary', disabled: saving || !editing.dirty, onClick: saveEditing },
                saving ? h(Spinner, { size: 14 }) : h(Icon, { name: 'check', size: 15 }),
                saving ? '保存中…' : editing.dirty ? '保存修改' : '已保存',
              ),
            ),
          ),
          detailError
            ? h('div', { className: 'igs-error', role: 'alert' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, detailError))
            : null,
          toast
            ? h('div', { className: 'igs-course-toast', role: 'status' }, h(Icon, { name: 'check', size: 15 }), h('span', null, toast))
            : null,
          h(
            'div',
            { className: 'igs-course-editor-layout' },
            h(
              'section',
              { className: 'igs-course-editor-card igs-course-meta-card' },
              h(
              'div',
              { className: 'igs-course-editor-summary' },
              h(
                'div',
                { className: 'igs-course-preview-head' },
                h(
                  'div',
                  { className: 'igs-course-preview-heading' },
                  h('span', { className: 'igs-course-preview-kicker' }, '实时训练曲线'),
                  h('h3', { className: 'igs-course-preview-title' }, d.name || '未命名课程'),
                ),
                h(
                  'span',
                  { className: `igs-course-preview-live${editing.dirty ? ' is-dirty' : ''}` },
                  editing.dirty ? '● 实时更新中' : '✓ 已保存',
                ),
              ),
              h(
                'div',
                { className: 'igs-course-badges' },
                h('span', { className: 'igs-course-cat' }, courseTagLabel(d.category)),
                h('span', { className: 'igs-course-chip-static' }, courseFmtDuration(editDuration)),
                h('span', { className: 'igs-course-chip-static' }, `NP ${Math.round(Number(d.normalizedPowerFtpPercent) || 0)}% FTP`),
                original.edited ? h('span', { className: 'igs-course-origin edited' }, '本地已编辑') : null,
                !original.hasOriginal ? h('span', { className: 'igs-course-origin custom' }, '自建课程') : null,
              ),
              h(
                'div',
                { className: 'igs-course-preview-chart-wrap' },
                h(CourseProfile, { bars: editBars, height: 186, ftpWatts, detailed: true }),
              ),
              h(
                'div',
                { className: 'igs-course-preview-stats' },
                h(
                  'div',
                  { className: 'igs-course-preview-stat' },
                  h('span', null, '总时长'),
                  h('strong', null, courseFmtDuration(editDuration)),
                ),
                h(
                  'div',
                  { className: 'igs-course-preview-stat' },
                  h('span', null, '训练块'),
                  h('strong', null, `${blocks.length} 段`),
                ),
                h(
                  'div',
                  { className: 'igs-course-preview-stat' },
                  h('span', null, 'NP'),
                  h('strong', null, `${Math.round(Number(d.normalizedPowerFtpPercent) || 0)}% FTP`),
                ),
              ),
              h(
                'div',
                { className: 'igs-course-zone-legend' },
                COURSE_ZONES.map(zone =>
                  h(
                    'span',
                    { key: zone.key, className: 'igs-course-zone-legend-item' },
                    h('i', { style: { background: zone.color } }),
                    zone.label,
                  ),
                ),
              ),
              h('p', { className: 'igs-course-note' }, ftpHint),
            ),
            h(
              'div',
              { className: 'igs-course-form-grid' },
              h(
                'div',
                { className: 'igs-course-info-title igs-course-span2' },
                h('h3', { className: 'igs-course-subheading' }, '课程信息'),
                h('span', { className: 'igs-course-note' }, '修改只保存到本地；右侧训练曲线会实时更新。'),
              ),
              h(
                'label',
                { className: 'igs-field igs-course-span2' },
                h('span', { className: 'igs-label' }, '课程名称'),
                h('input', {
                  className: 'igs-input', value: d.name || '', maxLength: 200,
                  onChange: event => patchDraft({ name: event.target.value }),
                }),
              ),
              h(
                'label',
                { className: 'igs-field igs-course-span2' },
                h('span', { className: 'igs-label' }, '课程说明'),
                h('textarea', {
                  className: 'igs-input igs-course-textarea', rows: 3, value: d.description || '',
                  onChange: event => patchDraft({ description: event.target.value }),
                }),
              ),
              h(
                'label',
                { className: 'igs-field' },
                h('span', { className: 'igs-label' }, '类型 / 分类'),
                h('input', {
                  className: 'igs-input', list: 'igs-course-category-list', value: d.category || '',
                  onChange: event => patchDraft({ category: event.target.value }),
                }),
                h(
                  'datalist',
                  { id: 'igs-course-category-list' },
                  Object.keys(COURSE_CATEGORY_LABELS).map(id => h('option', { key: id, value: id })),
                ),
              ),
              h(
                'label',
                { className: 'igs-field' },
                h('span', { className: 'igs-label' }, '标准化功率 NP（%FTP）'),
                h('input', {
                  className: 'igs-input', type: 'number', min: 0, max: 300, step: 0.1,
                  value: d.normalizedPowerFtpPercent ?? '', onChange: event => patchDraft({ normalizedPowerFtpPercent: event.target.value }),
                }),
              ),
              h(
                'label',
                { className: 'igs-field' },
                h('span', { className: 'igs-label' }, '标签（逗号分隔）'),
                h('input', {
                  className: 'igs-input', value: d.tagsText || '',
                  onChange: event => patchDraft({ tagsText: event.target.value }),
                }),
              ),
              h(
                'label',
                { className: 'igs-field' },
                h('span', { className: 'igs-label' }, '强度标签（逗号分隔）'),
                h('input', {
                  className: 'igs-input', value: d.intensityTagsText || '',
                  onChange: event => patchDraft({ intensityTagsText: event.target.value }),
                }),
              ),
              h(
                'label',
                { className: 'igs-field' },
                h('span', { className: 'igs-label' }, '作者 / 来源'),
                h('input', {
                  className: 'igs-input', value: d.author || '',
                  onChange: event => patchDraft({ author: event.target.value }),
                }),
              ),
            ),
          ),
          h(
            'section',
            { className: 'igs-course-editor-card igs-course-blocks-card' },
            h(
              'div',
              { className: 'igs-course-blocks-head' },
              h('div', null,
                h('h3', { className: 'igs-course-subheading' }, `训练步骤 · ${blocks.length} 段 · ${courseFmtDuration(editDuration)}`),
                h('p', { className: 'igs-course-note' }, '热身 / 稳态 / 渐进 / 冷身可改时长和 %FTP；自由骑没有功率目标。'),
              ),
              h('button', { type: 'button', className: 'igs-btn igs-btn-ghost', onClick: addBlock }, '＋ 添加训练块'),
            ),
            h(
              'div',
              { className: 'igs-course-block-list' },
              blocks.map((block, index) =>
                h(
                  'div',
                  { key: index, className: 'igs-course-block-row' },
                  h('span', { className: 'igs-course-block-num' }, index + 1),
                  h(
                    'select',
                    {
                      className: 'igs-select igs-course-block-type',
                      'aria-label': `第 ${index + 1} 段类型`,
                      value: block.type,
                      onChange: event => changeBlockType(index, event.target.value),
                    },
                    COURSE_BLOCK_TYPES.map(([value, label]) =>
                      h('option', { key: value, value }, label),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'igs-course-block-duration' },
                    h('input', {
                      className: 'igs-input', type: 'number', min: 1, max: 86400, step: 1,
                      'aria-label': `第 ${index + 1} 段时长（秒）`,
                      value: block.durationSeconds,
                      onChange: event => patchBlock(index, {
                        durationSeconds: Math.max(0, Math.trunc(Number(event.target.value) || 0)),
                      }),
                    }),
                    h('span', { className: 'igs-course-block-clock', title: '输入单位为秒；这里显示分:秒' }, courseBlockClock(block.durationSeconds)),
                  ),
                  block.type === 'free'
                    ? h('div', { className: 'igs-course-block-free' }, '自由骑 · 无功率目标')
                    : block.type === 'steady'
                      ? h(
                          'div',
                          { className: 'igs-course-block-power' },
                          h('input', {
                            className: 'igs-input', type: 'number', min: 1, max: 300, step: 0.5,
                            'aria-label': `第 ${index + 1} 段 %FTP`,
                            value: block.ftpPercentStart ?? '',
                            onChange: event => patchBlockPower(index, 'single', event.target.value),
                          }),
                          h('span', null, '% FTP'),
                          h('span', { className: 'igs-course-zone-tag', style: { borderLeft: `3px solid ${courseZoneFill(block.ftpPercentStart)}` } }, courseZoneLabel(block.ftpPercentStart)),
                        )
                      : h(
                          'div',
                          { className: 'igs-course-block-power' },
                          h('input', {
                            className: 'igs-input', type: 'number', min: 1, max: 300, step: 0.5,
                            'aria-label': `第 ${index + 1} 段起始 %FTP`,
                            value: block.ftpPercentStart ?? '',
                            onChange: event => patchBlockPower(index, 'start', event.target.value),
                          }),
                          h('span', null, '→'),
                          h('input', {
                            className: 'igs-input', type: 'number', min: 1, max: 300, step: 0.5,
                            'aria-label': `第 ${index + 1} 段结束 %FTP`,
                            value: block.ftpPercentEnd ?? '',
                            onChange: event => patchBlockPower(index, 'end', event.target.value),
                          }),
                          h('span', null, '% FTP'),
                          h('span', { className: 'igs-course-zone-tag', style: { borderLeft: `3px solid ${courseZoneFill(block.ftpPercentAvg)}` } }, courseZoneLabel(block.ftpPercentAvg)),
                        ),
                  h(
                    'div',
                    { className: 'igs-course-block-actions' },
                    h('button', { type: 'button', title: '上移', 'aria-label': '上移', disabled: index === 0, onClick: () => moveBlock(index, -1) }, '↑'),
                    h('button', { type: 'button', title: '下移', 'aria-label': '下移', disabled: index === blocks.length - 1, onClick: () => moveBlock(index, 1) }, '↓'),
                    h('button', { type: 'button', title: '复制这一段', 'aria-label': '复制这一段', onClick: () => duplicateBlock(index) }, '⧉'),
                    h('button', { type: 'button', title: '删除这一段', 'aria-label': '删除这一段', disabled: blocks.length <= 1, onClick: () => removeBlock(index) }, '×'),
                  ),
                ),
              ),
            ),
            h(
              'div',
              { className: 'igs-course-editor-foot' },
              h('span', { className: 'igs-course-save-state' }, editing.dirty ? '有尚未保存的修改' : '所有修改已保存到本地'),
              h(
                'button',
                { type: 'button', className: 'igs-btn igs-btn-primary', disabled: saving || !editing.dirty, onClick: saveEditing },
                saving ? h(Spinner, { size: 14 }) : h(Icon, { name: 'check', size: 15 }),
                saving ? '保存中…' : '保存修改',
              ),
            ),
          ),
          ),
          syncJob ? h(JobPanel, { t, job: syncJob }) : null,
        );
      }

      if (loading && !catalog) {
        return h('div', { className: 'igs-card igs-course-editor-loading' }, h(Spinner, { size: 20 }), h('span', null, '正在读取本地课程库…'));
      }
      if (!catalog) {
        return h(
          'div',
          { className: 'igs-card igs-load-error', role: 'alert' },
          h(Icon, { name: 'alert', size: 18 }),
          h('span', null, loadError || '课程库读取失败。'),
          h('button', { type: 'button', className: 'igs-btn igs-btn-ghost', onClick: refreshCatalog }, '重试'),
        );
      }
      if (catalog.missingLibrary) {
        return h(
          'div',
          { className: 'igs-card igs-load-error', role: 'alert' },
          h(Icon, { name: 'alert', size: 18 }),
          h('span', null, '没有找到本地课程库。请先运行插件 tools/import-cyclinghub.mjs 完成一次性导入。'),
        );
      }

      const ftpChipLabel =
        ftpStatus === 'ready' && ftpWatts
          ? `FTP ${ftpWatts} W`
          : ftpStatus === 'loading'
            ? '读取 FTP…'
            : ftpStatus === 'missing'
              ? 'FTP 未读取'
              : 'FTP 未连接';

      return h(
        React.Fragment,
        null,
        h(
          'section',
          { className: 'igs-course-hero' },
          h(
            'div',
            null,
            h('h2', { className: 'igs-course-heading' }, '骑行课程库'),
            h('p', { className: 'igs-course-sub' }, `本地课程 ${catalog.total} 门 · CyclingHub 一次性离线快照 · ${catalog.source && catalog.source.snapshotAt ? fmtDateTime(Date.parse(catalog.source.snapshotAt)) : ''}`),
          ),
          h(
            'div',
            { className: 'igs-course-hero-actions' },
            h(
              'span',
              {
                className: `igs-course-ftp-chip${ftpStatus === 'ready' ? ' is-ready' : ''}`,
                title:
                  ftpStatus === 'ready'
                    ? '课程曲线悬停时按此 FTP 换算实际功率'
                    : intervalsConnected
                      ? '正在从 intervals.icu 读取当前运动 FTP'
                      : '连接 intervals.icu 后可显示实际功率',
              },
              h(Icon, { name: 'activity', size: 13 }),
              ftpChipLabel,
            ),
            h('button', { type: 'button', className: 'igs-btn igs-btn-ghost', onClick: refreshCatalog }, h(Icon, { name: 'refresh', size: 14 }), '刷新列表'),
            h('button', { type: 'button', className: 'igs-btn igs-btn-ghost', disabled: exporting, onClick: exportLibrary }, exporting ? h(Spinner, { size: 14 }) : '导出通用 JSON'),
          ),
        ),
        loadError ? h('div', { className: 'igs-error', role: 'alert' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, loadError)) : null,
        toolError ? h('div', { className: 'igs-error', role: 'alert' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, toolError)) : null,
        toast ? h('div', { className: 'igs-course-toast', role: 'status' }, h(Icon, { name: 'check', size: 15 }), h('span', null, toast)) : null,
        h(
          'section',
          { className: 'igs-course-toolbar' },
          h('input', {
            className: 'igs-input igs-course-search', type: 'search',
            placeholder: '搜索课程名称、ID、说明、标签…', 'aria-label': '搜索课程',
            value: query, onChange: event => { setQuery(event.target.value); resetVisible(); },
          }),
          h(
            'select',
            { className: 'igs-select igs-course-sort', 'aria-label': '课程排序', value: sortMode, onChange: event => { setSortMode(event.target.value); resetVisible(); } },
            [
              ['default', '默认排序'], ['duration-asc', '时长：短 → 长'], ['duration-desc', '时长：长 → 短'],
              ['intensity-desc', '强度：高 → 低'], ['intensity-asc', '强度：低 → 高'], ['name', '名称 A → Z'],
            ].map(([value, label]) => h('option', { key: value, value }, label)),
          ),
        ),
        h(
          'section',
          { className: 'igs-course-filter-card' },
          h(
            'div',
            { className: 'igs-course-filter-row' },
            h('span', { className: 'igs-course-filter-title' }, '时长'),
            h('div', { className: 'igs-course-chips' },
              COURSE_DURATION_FILTERS.map(item => h(
                'button',
                {
                  key: item.id, type: 'button', 'aria-pressed': durationFilters.includes(item.id),
                  className: `igs-course-chip${durationFilters.includes(item.id) ? ' is-active' : ''}`,
                  onClick: () => toggleFrom(setDurationFilters, item.id),
                },
                item.label, h('span', { className: 'igs-course-chip-count' }, counts.duration[item.id] || 0),
              )),
            ),
          ),
          h(
            'div',
            { className: 'igs-course-filter-row' },
            h('span', { className: 'igs-course-filter-title' }, '强度'),
            h('div', { className: 'igs-course-chips' },
              COURSE_INTENSITY_FILTERS.map(item => h(
                'button',
                {
                  key: item.id, type: 'button', 'aria-pressed': intensityFilters.includes(item.id),
                  className: `igs-course-chip${intensityFilters.includes(item.id) ? ' is-active' : ''}`,
                  onClick: () => toggleFrom(setIntensityFilters, item.id),
                },
                item.label, h('span', { className: 'igs-course-chip-count' }, counts.intensity[item.id] || 0),
              )),
            ),
          ),
          h(
            'div',
            { className: 'igs-course-filter-row' },
            h('span', { className: 'igs-course-filter-title' }, '类型'),
            h('div', { className: 'igs-course-chips' },
              tagIds.map(id => h(
                'button',
                {
                  key: id, type: 'button', 'aria-pressed': tagFilters.includes(id),
                  className: `igs-course-chip${tagFilters.includes(id) ? ' is-active' : ''}`,
                  onClick: () => toggleFrom(setTagFilters, id),
                },
                courseTagLabel(id), h('span', { className: 'igs-course-chip-count' }, counts.tags[id] || 0),
              )),
            ),
          ),
          anyFilter
            ? h('div', { className: 'igs-course-filter-foot' },
                h('span', null, `当前筛选：${filtered.length} / ${catalog.total} 门`),
                h('button', { type: 'button', className: 'igs-link-btn', onClick: clearFilters }, '清除全部筛选'),
              )
            : null,
        ),
        h(
          'section',
          { className: 'igs-course-syncbar' },
          h(
            'div',
            { className: 'igs-course-syncinfo' },
            h('strong', null, `已选 ${selected.length} 门`),
            h('span', null, igConnected ? 'iGPSPORT 已连接 · 同步后课程进入 App 的「我的课程」' : '请先在「训练同步」页连接 iGPSPORT'),
          ),
          h(
            'div',
            { className: 'igs-course-sync-actions' },
            h(
              'label',
              { className: 'igs-course-check', title: '已是最新的课程通常会自动跳过；勾选后强制覆盖同 ID 课程' },
              h('input', { type: 'checkbox', checked: forceSync, onChange: event => setForceSync(event.target.checked) }),
              '强制重新上传',
            ),
            h(
              'button',
              { type: 'button', className: 'igs-btn igs-btn-ghost', disabled: !filtered.length, onClick: toggleSelectFiltered },
              allFilteredSelected ? '取消全选当前结果' : `全选当前结果 (${filtered.length})`,
            ),
            selected.length
              ? h('button', { type: 'button', className: 'igs-btn igs-btn-ghost', disabled: syncing, onClick: () => setSelected([]) }, '清空选择')
              : null,
            h(
              'button',
              { type: 'button', className: 'igs-btn igs-btn-primary', disabled: syncing || !igConnected || !selected.length, onClick: () => startSync(selected) },
              syncing ? h(Spinner, { size: 14 }) : h(Icon, { name: 'refresh', size: 15 }),
              syncing ? '同步中…' : `同步选中到 iGPSPORT (${selected.length})`,
            ),
          ),
        ),
        syncError ? h('div', { className: 'igs-error', role: 'alert' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, syncError)) : null,
        h(
          'div',
          { className: 'igs-course-resultline' },
          h('span', null, `显示 ${visibleCourses.length} / 匹配 ${filtered.length} / 全部 ${catalog.total} 门`),
          selected.length ? h('span', { className: 'igs-course-selected-hint' }, `已跨筛选选中 ${selected.length} 门`) : null,
        ),
        !visibleCourses.length
          ? h('div', { className: 'igs-course-empty' }, '没有匹配的训练课程，请调整筛选条件。')
          : h(
              'div',
              { className: 'igs-course-grid' },
              visibleCourses.map(course => {
                const selectedNow = selectedSet.has(course.id);
                const syncStatus = (course.sync && course.sync.status) || 'unsynced';
                return h(
                  'article',
                  {
                    key: course.id,
                    className: `igs-course-card${selectedNow ? ' is-selected' : ''}`,
                    onClick: () => openCourse(course.id),
                  },
                  h(
                    'div',
                    { className: 'igs-course-card-top' },
                    h('input', {
                      type: 'checkbox', className: 'igs-course-select', checked: selectedNow,
                      'aria-label': `选择课程 ${course.name}`,
                      onClick: event => event.stopPropagation(),
                      onChange: () => toggleSelect(course.id),
                    }),
                    h('span', { className: 'igs-course-cat' }, courseTagLabel(course.category)),
                    h('span', { className: 'igs-course-card-duration' }, courseFmtDuration(course.durationSeconds)),
                    course.edited ? h('span', { className: 'igs-course-origin edited' }, '已编辑') : null,
                    course.origin === 'custom' ? h('span', { className: 'igs-course-origin custom' }, '自建') : null,
                  ),
                  h('h3', { className: 'igs-course-card-title' }, course.name),
                  h(CourseProfile, { bars: course.previewBars, height: 54, ftpWatts }),
                  h('p', { className: 'igs-course-card-desc' }, course.description || '（无说明）'),
                  h(
                    'div',
                    { className: 'igs-course-card-meta' },
                    h('span', { className: 'igs-course-np' }, `NP ${Math.round(Number(course.normalizedPowerFtpPercent) || 0)}% FTP`),
                    h('span', { className: 'igs-course-zone-dot', style: { background: courseZoneFill(course.normalizedPowerFtpPercent) } }),
                    (course.tags || []).slice(0, 3).map(tag =>
                      h('span', { key: tag, className: 'igs-course-tag' }, courseTagLabel(tag)),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'igs-course-card-foot' },
                    h(
                      'span',
                      { className: `igs-course-sync-state state-${syncStatus}` },
                      syncStatus === 'synced' ? '✓ 已同步到 iGPSPORT' : syncStatus === 'modified' ? '● 已修改，待同步更新' : '未同步',
                    ),
                    h(
                      'div',
                      { className: 'igs-course-card-actions' },
                      h(
                        'button',
                        {
                          type: 'button', className: 'igs-btn igs-btn-ghost igs-btn-smx',
                          onClick: event => { event.stopPropagation(); openCourse(course.id); },
                        },
                        '查看 / 编辑',
                      ),
                      h(
                        'button',
                        {
                          type: 'button', className: 'igs-btn igs-btn-ghost igs-btn-smx',
                          disabled: syncing || !igConnected,
                          onClick: event => { event.stopPropagation(); startSync([course.id]); },
                        },
                        syncing ? '同步中' : syncStatus === 'modified' ? '同步更新' : '同步这门',
                      ),
                    ),
                  ),
                );
              }),
            ),
        visibleCourses.length < filtered.length
          ? h(
              'div',
              { className: 'igs-course-more' },
              h(
                'button',
                { type: 'button', className: 'igs-btn igs-btn-ghost', onClick: () => setVisibleCount(count => count + 48) },
                `加载更多（还有 ${filtered.length - visibleCourses.length} 门）`,
              ),
            )
          : null,
        h(
          'div',
          { className: 'igs-course-footnote' },
          h(Icon, { name: 'shield', size: 14 }),
          h('span', null, '课程来源：CyclingHub 公开课表库，仅保存在本机；编辑内容不会写回原网站。'),
        ),
        syncJob ? h(JobPanel, { t, job: syncJob }) : null,
      );
    }

    function Panel({ t }) {
      const [state, setState] = useState(null);
      const [loading, setLoading] = useState(true);
      const [loadError, setLoadError] = useState('');
      const [job, setJob] = useState(null);
      const [error, setError] = useState('');
      const [busy, setBusy] = useState(null);
      const [tab, setTab] = useState('coach');
      const initializedRef = useRef(false);
      const [form, setForm] = useState({
        maxActivities: 5,
        activityType: '',
        forceActivities: false,
        workoutFolderId: '',
        forceWorkouts: false,
        sport: 'Ride',
      });
      const [workoutFolders, setWorkoutFolders] = useState(null);
      const [workoutFoldersLoading, setWorkoutFoldersLoading] = useState(false);
      const [workoutFoldersError, setWorkoutFoldersError] = useState('');

      const loadWorkoutFolders = useCallback(async () => {
        setWorkoutFoldersLoading(true);
        setWorkoutFoldersError('');
        try {
          const data = await apiRequest('/workout-folders');
          const folders = data && Array.isArray(data.folders) ? data.folders : [];
          setWorkoutFolders(folders);
          setForm(prev => {
            if (!prev.workoutFolderId) return prev;
            const exists = folders.some(folder => String(folder.id) === String(prev.workoutFolderId));
            return exists ? prev : { ...prev, workoutFolderId: '' };
          });
        } catch (err) {
          setWorkoutFoldersError((err && err.message) || String(err));
        } finally {
          setWorkoutFoldersLoading(false);
        }
      }, []);

      const loadState = useCallback(async () => {
        setLoading(true);
        setLoadError('');
        try {
          const data = await apiRequest('/state');
          setState(data);
          if (!initializedRef.current && data.settings) {
            initializedRef.current = true;
            setForm(prev => ({
              ...prev,
              maxActivities: data.settings.maxActivities,
              activityType: data.settings.activityType || '',
              workoutFolderId:
                data.settings.workoutFolderId === null || data.settings.workoutFolderId === undefined
                  ? ''
                  : String(data.settings.workoutFolderId),
              sport: data.settings.sport || 'Ride',
            }));
          }
          if (!job) {
            const latest = data.activeJobId
              ? data.jobs.find(item => item.id === data.activeJobId)
              : data.jobs[0];
            if (latest) setJob(latest);
          }
        } catch (err) {
          setLoadError((err && err.message) || t('loadFailed'));
        } finally {
          setLoading(false);
        }
      }, [job, t]);

      useEffect(() => {
        loadState();
        // Run once on mount; later refreshes are driven by actions and polling.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      useEffect(() => {
        if (!job || job.status !== 'running') return undefined;
        const jobId = job.id;
        let cancelled = false;
        const tick = async () => {
          try {
            const data = await apiRequest(`/jobs/${encodeURIComponent(jobId)}`);
            if (cancelled) return;
            setJob(data.job);
            setError('');
          } catch (err) {
            if (cancelled) return;
            if (err && err.status === 404) {
              setJob(prev =>
                prev && prev.id === jobId
                  ? { ...prev, status: 'failed', finishedAt: Date.now(), error: t('jobLost') }
                  : prev,
              );
              setError(t('jobLost'));
            } else {
              setError((err && err.message) || t('loadFailed'));
            }
          }
        };
        const timer = setInterval(tick, 800);
        tick();
        return () => {
          cancelled = true;
          clearInterval(timer);
        };
      }, [job ? job.id : null, job ? job.status : null, t]);

      useEffect(() => {
        if (!job || job.status === 'running') return undefined;
        let cancelled = false;
        apiRequest('/state')
          .then(latestState => {
            if (!cancelled) setState(latestState);
          })
          .catch(() => {
            // The job result stays visible; history refreshes on the next action.
          });
        return () => {
          cancelled = true;
        };
      }, [job ? job.id : null, job ? job.status : null]);

      const connect = useCallback(async (provider, payload) => {
        const data = await apiRequest('/connect', {
          method: 'POST',
          body: { provider, locale: localText('zh', 'en'), [provider]: payload },
        });
        setState(data.state);
      }, []);

      const disconnect = useCallback(async provider => {
        const data = await apiRequest('/disconnect', {
          method: 'POST',
          body: { provider, locale: localText('zh', 'en') },
        });
        setState(data.state);
      }, []);

      const startJob = useCallback(
        async type => {
          if (busy) return;
          setError('');
          setBusy(type);
          try {
            const data = await apiRequest('/jobs', {
              method: 'POST',
              body: {
                type,
                locale: localText('zh', 'en'),
                options: {
                  maxActivities: Number(form.maxActivities),
                  activityType: form.activityType,
                  workoutFolderId: form.workoutFolderId ? Number(form.workoutFolderId) : null,
                  sport: form.sport,
                  forceActivities: Boolean(form.forceActivities),
                  forceWorkouts: Boolean(form.forceWorkouts),
                },
              },
            });
            setJob(data.job);
          } catch (err) {
            setError((err && err.message) || t('loadFailed'));
          } finally {
            setBusy(null);
          }
        },
        [busy, form, t],
      );

      const igConnected = Boolean(state && state.connected && state.connected.igpsport);
      const intervalsConnected = Boolean(state && state.connected && state.connected.intervals);
      const bothConnected = igConnected && intervalsConnected;
      const running = Boolean(job && job.status === 'running');
      const actionsDisabled = !bothConnected || running || Boolean(busy);
      const lockedHint = bothConnected ? null : t('lockedHint');
      const allTypes = (state && state.options && state.options.activityTypes) || [];
      const allSports = (state && state.options && state.options.sports) || [];
      const activityTypeOptions = [
        { value: '', label: t('keepOriginal') },
        ...allTypes.map(type => ({ value: type.value, label: t(`type_${type.value}`) })),
      ];
      const sportOptions = allSports.map(sport => ({
        value: sport.value,
        label: t(`sport_${sport.value}`),
      }));

      const jobRunningType = job && job.status === 'running' ? job.type : null;
      const intervalsAccount = state && state.accounts ? state.accounts.intervals : null;
      const intervalsLibraryKey = intervalsConnected
        ? `${(intervalsAccount && intervalsAccount.connectedAt) || ''}:${
            (intervalsAccount && intervalsAccount.athlete && intervalsAccount.athlete.id) || ''
          }`
        : '';

      useEffect(() => {
        if (tab !== 'sync' || !intervalsConnected) return undefined;
        loadWorkoutFolders();
        return undefined;
      }, [tab, intervalsConnected, intervalsLibraryKey, loadWorkoutFolders]);

      const folderList = Array.isArray(workoutFolders) ? workoutFolders : [];
      const folderPlaceholder = workoutFoldersLoading
        ? t('workoutFolderLoading')
        : workoutFoldersError
          ? t('workoutFolderLoadFailed')
          : folderList.length
            ? t('workoutFolderPlaceholder')
            : t('workoutFolderEmpty');
      const folderOptions = [
        { value: '', label: folderPlaceholder },
        ...folderList.map(folder => ({
          value: String(folder.id),
          label: `${folder.name}${t('workoutFolderCount').replace(
            '{n}',
            String(folder.cyclingCount ?? 0),
          )}`,
        })),
      ];
      const workoutsDisabled =
        actionsDisabled || !form.workoutFolderId || workoutFoldersLoading || Boolean(workoutFoldersError);

      return h(
        'div',
        { className: 'igs-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'igs-shell' },
          h(
            'header',
            { className: 'igs-header' },
            h(
              'div',
              { className: 'igs-brand' },
              h('span', { className: 'igs-brand-mark' }, h(BrandGlyph, { size: 28 })),
              h(
                'div',
                { className: 'igs-brand-text' },
                h('h1', { className: 'igs-title' }, t('brandTitle')),
                h('p', { className: 'igs-subtitle' }, t('brandSubtitle')),
              ),
            ),
            h(
              'div',
              { className: 'igs-header-actions' },
              h(
                'span',
                {
                  className: `igs-connect-state ${
                    (tab === 'sync' ? bothConnected : tab === 'courses' ? igConnected : intervalsConnected)
                      ? 'ok'
                      : 'off'
                  }`,
                  role: 'status',
                },
                h('span', { className: 'igs-status-dot', 'aria-hidden': true }),
                tab === 'sync'
                  ? bothConnected
                    ? t('allConnected')
                    : t('notAllConnected')
                  : tab === 'courses'
                    ? igConnected
                      ? 'iGPSPORT 已连接'
                      : '请连接 iGPSPORT'
                    : intervalsConnected
                      ? t('coachStatusOk')
                      : t('coachStatusOff'),
              ),
              tab === 'sync'
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'igs-btn igs-btn-primary',
                      onClick: () => startJob('all'),
                      disabled: workoutsDisabled,
                      title:
                        bothConnected && !form.workoutFolderId
                          ? t('workoutFolderRequired')
                          : undefined,
                    },
                    jobRunningType === 'all' || busy === 'all'
                      ? h(Spinner)
                      : h(Icon, { name: 'refresh', size: 16 }),
                    t('syncAll'),
                  )
                : null,
            ),
          ),
          h(
            'div',
            { className: 'igs-tabs', role: 'tablist', 'aria-label': t('brandTitle') },
            h(
              'button',
              {
                type: 'button',
                role: 'tab',
                id: 'igs-tab-coach',
                className: 'igs-tab',
                'aria-selected': tab === 'coach',
                onClick: () => setTab('coach'),
              },
              h(Icon, { name: 'spark', size: 15 }),
              t('tabCoach'),
            ),
            h(
              'button',
              {
                type: 'button',
                role: 'tab',
                id: 'igs-tab-sync',
                className: 'igs-tab',
                'aria-selected': tab === 'sync',
                onClick: () => setTab('sync'),
              },
              h(Icon, { name: 'refresh', size: 15 }),
              t('tabSync'),
            ),
            h(
              'button',
              {
                type: 'button',
                role: 'tab',
                id: 'igs-tab-courses',
                className: 'igs-tab',
                'aria-selected': tab === 'courses',
                onClick: () => setTab('courses'),
              },
              h(Icon, { name: 'bike', size: 15 }),
              '课程库',
            ),
          ),
          error && tab === 'sync'
            ? h(
                'div',
                { className: 'igs-error igs-banner', role: 'alert' },
                h(Icon, { name: 'alert', size: 16 }),
                h('span', { className: 'igs-banner-text' }, error),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'igs-icon-btn igs-banner-close',
                    'aria-label': t('dismiss'),
                    title: t('dismiss'),
                    onClick: () => setError(''),
                  },
                  h(Icon, { name: 'close', size: 14 }),
                ),
              )
            : null,
          loading && !state
            ? h(
                'div',
                { className: 'igs-loading', role: 'status' },
                h(Spinner, { size: 20 }),
                h('span', null, t('loading')),
              )
            : loadError && !state
              ? h(
                  'div',
                  { className: 'igs-card igs-load-error', role: 'alert' },
                  h(Icon, { name: 'alert', size: 18 }),
                  h('span', null, loadError || t('loadFailed')),
                  h(
                    'button',
                    { type: 'button', className: 'igs-btn igs-btn-ghost', onClick: loadState },
                    t('retry'),
                  ),
                )
              : h(
                  React.Fragment,
                  null,
                  tab === 'sync'
                    ? h(
                        React.Fragment,
                        null,
                  h('div', { className: 'igs-section-head' },
                    h('h2', { className: 'igs-section-title' }, t('sectionAccounts')),
                  ),
                  h(
                    'div',
                    { className: 'igs-accounts' },
                    h(ConnectCard, {
                      t,
                      provider: 'igpsport',
                      connected: igConnected,
                      account: state && state.accounts ? state.accounts.igpsport : null,
                      onConnect: connect,
                      onDisconnect: disconnect,
                      locked: running,
                    }),
                    h(ConnectCard, {
                      t,
                      provider: 'intervals',
                      connected: intervalsConnected,
                      account: state && state.accounts ? state.accounts.intervals : null,
                      onConnect: connect,
                      onDisconnect: disconnect,
                      locked: running,
                    }),
                  ),
                  h(
                    'div',
                    { className: 'igs-section-head' },
                    h('h2', { className: 'igs-section-title' }, t('sectionActions')),
                    h('span', { className: 'igs-section-hint' }, t('actionsHint')),
                  ),
                  h(
                    'div',
                    { className: 'igs-actions' },
                    h(
                      ActionCard,
                      {
                        t,
                        tone: 'brand',
                        icon: 'activity',
                        title: t('cardActivitiesTitle'),
                        desc: t('cardActivitiesDesc'),
                        buttonLabel: t('startActivities'),
                        onRun: () => startJob('sync'),
                        disabled: actionsDisabled,
                        running: jobRunningType === 'sync' || busy === 'sync',
                        lockedHint,
                      },
                      h(
                        'div',
                        { className: 'igs-fields' },
                        h(SelectField, {
                          id: 'igs-igp-max',
                          label: t('recentActivities'),
                          value: String(form.maxActivities),
                          options: [5, 10, 20, 30, 50].map(value => ({
                            value: String(value),
                            label: String(value),
                          })),
                          onChange: value =>
                            setForm(prev => ({ ...prev, maxActivities: Number(value) })),
                          disabled: actionsDisabled,
                        }),
                        h(SelectField, {
                          id: 'igs-igp-type',
                          label: t('activityTypeLabel'),
                          value: form.activityType,
                          options: activityTypeOptions,
                          onChange: value => setForm(prev => ({ ...prev, activityType: value })),
                          disabled: actionsDisabled,
                        }),
                        h(SwitchRow, {
                          id: 'igs-igp-force',
                          label: t('forceActivities'),
                          hint: t('forceActivitiesHint'),
                          checked: form.forceActivities,
                          onChange: value => setForm(prev => ({ ...prev, forceActivities: value })),
                          disabled: actionsDisabled,
                        }),
                      ),
                    ),
                    h(
                      ActionCard,
                      {
                        t,
                        tone: 'success',
                        icon: 'calendar',
                        title: t('cardWorkoutsTitle'),
                        desc: t('cardWorkoutsDesc'),
                        buttonLabel: t('startWorkouts'),
                        onRun: () => startJob('workouts'),
                        disabled: workoutsDisabled,
                        running: jobRunningType === 'workouts' || busy === 'workouts',
                        lockedHint:
                          lockedHint ||
                          (bothConnected && !form.workoutFolderId
                            ? t('workoutFolderRequired')
                            : null),
                        footNote: t('workoutFolderNote'),
                      },
                      h(
                        'div',
                        { className: 'igs-fields' },
                        h(SelectField, {
                          id: 'igs-igp-workout-folder',
                          label: t('workoutFolder'),
                          value: form.workoutFolderId,
                          options: folderOptions,
                          onChange: value =>
                            setForm(prev => ({ ...prev, workoutFolderId: value })),
                          disabled: actionsDisabled || workoutFoldersLoading,
                        }),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'igs-link-btn',
                            onClick: loadWorkoutFolders,
                            disabled: actionsDisabled || workoutFoldersLoading,
                          },
                          workoutFoldersLoading ? t('loading') : t('workoutFolderRefresh'),
                        ),
                        workoutFoldersError
                          ? h(
                              'div',
                              { className: 'igs-error', role: 'alert' },
                              h(Icon, { name: 'alert', size: 15 }),
                              h('span', null, workoutFoldersError),
                            )
                          : null,
                        h(SwitchRow, {
                          id: 'igs-igp-force-workouts',
                          label: t('forceWorkouts'),
                          hint: t('forceWorkoutsHint'),
                          checked: form.forceWorkouts,
                          onChange: value => setForm(prev => ({ ...prev, forceWorkouts: value })),
                          disabled: actionsDisabled,
                        }),
                      ),
                    ),
                    h(
                      ActionCard,
                      {
                        t,
                        tone: 'warn',
                        icon: 'sliders',
                        title: t('cardZonesTitle'),
                        desc: t('cardZonesDesc'),
                        buttonLabel: t('startZones'),
                        onRun: () => startJob('zones'),
                        disabled: actionsDisabled,
                        running: jobRunningType === 'zones' || busy === 'zones',
                        lockedHint,
                        footNote: t('zonesNote'),
                      },
                      h(
                        'div',
                        { className: 'igs-fields' },
                        h(SelectField, {
                          id: 'igs-igp-sport',
                          label: t('sportLabel'),
                          value: form.sport,
                          options: sportOptions.some(option => option.value === form.sport)
                            ? sportOptions
                            : [{ value: form.sport, label: form.sport }, ...sportOptions],
                          onChange: value => setForm(prev => ({ ...prev, sport: value })),
                          disabled: actionsDisabled,
                        }),
                      ),
                    ),
                  ),
                  job ? h(JobPanel, { t, job }) : null,
                  state && state.history
                    ? h(HistoryPanel, {
                        t,
                        history: state.history,
                        currentJobId: job ? job.id : null,
                      })
                    : null,
                  h(
                    'div',
                    { className: 'igs-footnote' },
                    h(Icon, { name: 'shield', size: 14 }),
                    h('span', null, t('footerNote')),
                  ),
                      )
                    : tab === 'courses'
                      ? h(CourseLibrary, {
                          t,
                          igConnected,
                          intervalsConnected,
                          sport: form.sport,
                        })
                      : h(CoachPanel, { t, state, connect, disconnect }),
                ),
        ),
      );
    }

    function PanelIcon({ size }) {
      return h(
        'span',
        { style: { display: 'inline-flex', width: size, height: size, alignItems: 'center', justifyContent: 'center' } },
        h(BrandGlyph, { size, mono: true }),
      );
    }

    const CSS = `
.igs-page {
  box-sizing: border-box;
  width: 100%;
  min-height: 100%;
  height: 100%;
  overflow: auto;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  container-type: inline-size;
}
.igs-page *, .igs-page *::before, .igs-page *::after { box-sizing: border-box; }
.igs-shell {
  max-width: 1120px;
  margin: 0 auto;
  padding: 28px 32px 56px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 100%;
}
.igs-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 4px 0 2px;
}
.igs-brand { display: flex; align-items: center; gap: 14px; min-width: 0; }
.igs-brand-mark {
  width: 48px; height: 48px; border-radius: 14px; flex: none;
  display: grid; place-items: center;
  background: linear-gradient(135deg,
    color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, var(--dsw-alias-bg-layer-1)),
    color-mix(in srgb, var(--dsw-alias-state-success-primary) 18%, var(--dsw-alias-bg-layer-1)));
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent);
  box-shadow: 0 8px 22px -14px color-mix(in srgb, var(--dsw-alias-brand-primary) 70%, transparent);
}
.igs-brand-text { min-width: 0; }
.igs-title {
  margin: 0;
  font-size: 24px;
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--dsw-alias-label-primary);
}
.igs-subtitle {
  margin: 5px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--dsw-alias-label-secondary);
}
.igs-header-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.igs-connect-state {
  display: inline-flex; align-items: center; gap: 7px;
  font-size: 12.5px; font-weight: 500;
  padding: 6px 11px; border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
}
.igs-connect-state.ok {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 22%, transparent);
}
.igs-status-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 18%, transparent);
}
.igs-connect-state.off .igs-status-dot { color: var(--dsw-alias-state-idle-primary); box-shadow: none; }
.igs-card {
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  padding: 20px;
}
.igs-section-head {
  display: flex; align-items: baseline; justify-content: space-between;
  gap: 12px; flex-wrap: wrap;
  margin: 2px 2px -8px;
}
.igs-section-title {
  margin: 0;
  font-size: 12px; font-weight: 650; letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-secondary);
}
.igs-sr-only {
  position: absolute;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.igs-section-hint { font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.igs-accounts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: stretch;
}
.igs-account { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.igs-account.is-connected {
  padding: 16px 18px;
  justify-content: center;
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, var(--dsw-alias-border-l1));
  background: linear-gradient(135deg,
    color-mix(in srgb, var(--dsw-alias-state-success-primary) 5%, var(--dsw-alias-bg-layer-1)),
    var(--dsw-alias-bg-layer-1));
}
.igs-account-head { display: flex; align-items: center; gap: 12px; min-width: 0; }
.igs-account-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.igs-provider-icon {
  width: 36px; height: 36px; border-radius: 11px; flex: none;
  display: grid; place-items: center;
  border: 1px solid transparent;
}
.igs-provider-igp {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent);
  color: var(--dsw-alias-state-success-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, transparent);
}
.igs-provider-icu {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent);
  color: var(--dsw-alias-brand-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
}
.igs-account-name {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  font-size: 15px; font-weight: 650; line-height: 1.3;
}
.igs-account-meta {
  font-size: 12.5px; color: var(--dsw-alias-label-secondary);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.igs-account-desc { margin: 0; font-size: 13px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.igs-account-form { display: flex; flex-direction: column; gap: 12px; flex: 1; }
.igs-account-hint { margin: 0; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); opacity: 0.9; }
.igs-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.igs-fields { display: flex; flex-direction: column; gap: 12px; }
.igs-label { font-size: 12.5px; font-weight: 550; color: var(--dsw-alias-label-secondary); }
.igs-label-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.igs-link {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 12px; color: var(--dsw-alias-brand-primary);
  text-decoration: none; font-weight: 500;
}
.igs-link:hover { text-decoration: underline; }
.igs-input-row { position: relative; display: flex; align-items: center; }
.igs-input, .igs-select {
  width: 100%; height: 38px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.igs-input-affix { padding-right: 40px; }
.igs-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.65; }
.igs-input:hover, .igs-select:hover { border-color: var(--dsw-alias-label-secondary); }
.igs-input:focus-visible, .igs-select:focus-visible {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
}
.igs-input:disabled, .igs-select:disabled { opacity: 0.55; cursor: not-allowed; }
.igs-style-ignore {}
.igs-input-icon-btn {
  position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
  width: 30px; height: 30px; border: 0; border-radius: 8px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  display: grid; place-items: center; cursor: pointer;
}
.igs-input-icon-btn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.igs-select-wrap { position: relative; display: flex; align-items: center; }
.igs-select { appearance: none; -webkit-appearance: none; padding-right: 34px; cursor: pointer; }
.igs-select-chevron {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  color: var(--dsw-alias-label-secondary); pointer-events: none; display: grid; place-items: center;
}
.igs-field-hint { margin: 0; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.igs-seg {
  display: inline-flex; width: 100%; padding: 3px; gap: 2px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
}
.igs-seg-btn {
  flex: 1; height: 30px; border: 0; border-radius: 7px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  font-size: 13px; font-family: inherit; cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.igs-seg-btn:hover:not(:disabled) { color: var(--dsw-alias-label-primary); }
.igs-seg-btn[aria-pressed="true"] {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
  box-shadow: 0 1px 3px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
}
.igs-seg-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.igs-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: 38px; padding: 0 16px; border-radius: 10px;
  border: 1px solid transparent;
  font-size: 14px; font-weight: 550; font-family: inherit;
  cursor: pointer; white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.1s ease, opacity 0.15s ease;
}
.igs-btn:active:not(:disabled) { transform: translateY(1px); }
.igs-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.igs-btn-primary {
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
}
.igs-btn-primary:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-bg-base));
}
.igs-btn-ghost {
  background: var(--dsw-alias-bg-base);
  border-color: var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-primary);
}
.igs-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.igs-link-btn {
  align-self: flex-start; padding: 0; border: 0; background: transparent;
  color: var(--dsw-alias-brand-primary); font: inherit; font-size: 11.5px; line-height: 1.5;
  cursor: pointer;
}
.igs-link-btn:hover:not(:disabled) { text-decoration: underline; }
.igs-link-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.igs-btn-block { width: 100%; }
.igs-icon-btn {
  width: 32px; height: 32px; flex: none; border-radius: 8px;
  border: 1px solid transparent; background: transparent;
  color: var(--dsw-alias-label-secondary);
  display: grid; place-items: center; cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.igs-icon-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.igs-icon-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.igs-btn:focus-visible, .igs-icon-btn:focus-visible, .igs-input-icon-btn:focus-visible,
.igs-seg-btn:focus-visible, .igs-link:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.igs-pill {
  display: inline-flex; align-items: center; gap: 6px;
  height: 22px; padding: 0 9px; border-radius: 999px;
  font-size: 11.5px; font-weight: 550; line-height: 1;
  border: 1px solid transparent; white-space: nowrap;
}
.igs-pill-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.igs-pill-ok {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, transparent);
}
.igs-pill-off {
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l1);
}
.igs-pill-run {
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
}
.igs-pill-err {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 20%, transparent);
}
.igs-error {
  display: flex; align-items: flex-start; gap: 8px;
  padding: 9px 11px; border-radius: 9px;
  font-size: 12.5px; line-height: 1.5;
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 20%, transparent);
  word-break: break-word;
}
.igs-error svg { margin-top: 1px; }
.igs-banner { align-items: center; }
.igs-banner-text { flex: 1; min-width: 0; }
.igs-banner-close { color: inherit; }
.igs-actions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  align-items: stretch;
}
.igs-action {
  --igs-tone: var(--dsw-alias-brand-primary);
  position: relative; overflow: hidden;
  display: flex; flex-direction: column; gap: 14px;
  padding: 20px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  min-width: 0;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}
.igs-action:hover { border-color: var(--dsw-alias-border-l2); box-shadow: 0 10px 26px -22px color-mix(in srgb, var(--dsw-alias-label-primary) 60%, transparent); }
.igs-action::before {
  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px;
  background: linear-gradient(90deg, var(--igs-tone), transparent 85%);
  opacity: 0.85;
}
.igs-tone-brand { --igs-tone: var(--dsw-alias-brand-primary); }
.igs-tone-success { --igs-tone: var(--dsw-alias-state-success-primary); }
.igs-tone-warn { --igs-tone: var(--dsw-alias-state-warn-primary); }
.igs-action-top { display: flex; align-items: flex-start; gap: 12px; }
.igs-action-icon {
  width: 40px; height: 40px; border-radius: 11px; flex: none;
  display: grid; place-items: center;
  color: var(--igs-tone);
  background: color-mix(in srgb, var(--igs-tone) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--igs-tone) 20%, transparent);
}
.igs-action-heading { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.igs-action-title { margin: 0; font-size: 15px; font-weight: 650; line-height: 1.35; color: var(--dsw-alias-label-primary); }
.igs-action-desc { margin: 0; font-size: 12.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.igs-action-body { display: flex; flex-direction: column; gap: 12px; }
.igs-action-foot { margin-top: auto; display: flex; flex-direction: column; gap: 10px; }
.igs-action-note { margin: 0; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.igs-lock-hint {
  display: flex; align-items: flex-start; gap: 6px;
  font-size: 11.5px; line-height: 1.4; color: var(--dsw-alias-label-secondary);
}
.igs-lock-hint svg { margin-top: 1px; }
.igs-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; cursor: pointer; }
.igs-switch-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.igs-switch-label { font-size: 13px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.igs-switch-hint { font-size: 11.5px; line-height: 1.4; color: var(--dsw-alias-label-secondary); }
.igs-switch { position: relative; flex: none; display: inline-flex; }
.igs-switch-input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.igs-switch-input:disabled { cursor: not-allowed; }
.igs-switch-track {
  width: 38px; height: 22px; border-radius: 999px;
  background: var(--dsw-alias-border-l2);
  position: relative; transition: background 0.18s ease;
}
.igs-switch-input:checked + .igs-switch-track { background: var(--dsw-alias-brand-primary); }
.igs-switch-input:disabled + .igs-switch-track { opacity: 0.5; }
.igs-switch-thumb {
  position: absolute; top: 2px; left: 2px;
  width: 18px; height: 18px; border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 25%, transparent);
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.igs-switch-input:checked + .igs-switch-track .igs-switch-thumb { transform: translateX(16px); }
.igs-switch-input:focus-visible + .igs-switch-track {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.igs-job {
  display: flex; flex-direction: column; gap: 14px;
  padding: 20px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
}
.igs-job-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.igs-job-state { display: grid; place-items: center; color: var(--dsw-alias-brand-primary); }
.igs-job-state-ok { color: var(--dsw-alias-state-success-primary); }
.igs-job-state-err { color: var(--dsw-alias-state-error-primary); }
.igs-job-title { font-size: 15px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-job-time { margin-left: auto; font-size: 12px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.igs-progress {
  position: relative; height: 5px; border-radius: 999px; overflow: hidden;
  background: var(--dsw-alias-bg-layer-2);
}
.igs-progress-bar {
  position: absolute; top: 0; bottom: 0; left: 0; width: 38%;
  border-radius: inherit;
  background: linear-gradient(90deg, transparent, var(--dsw-alias-brand-primary), transparent);
  animation: igs-slide 1.25s ease-in-out infinite;
}
.igs-progress.is-done .igs-progress-bar { animation: none; transform: none; width: 100%; background: var(--dsw-alias-state-success-primary); }
.igs-progress.is-failed .igs-progress-bar { animation: none; transform: none; width: 100%; background: var(--dsw-alias-state-error-primary); }
@keyframes igs-slide {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(290%); }
}
.igs-result { display: flex; flex-direction: column; gap: 12px; }
.igs-result-block { display: flex; flex-direction: column; gap: 8px; }
.igs-result-block + .igs-result-block { padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); }
.igs-result-heading { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.igs-stats { display: flex; flex-wrap: wrap; gap: 8px; }
.igs-stat {
  display: inline-flex; align-items: baseline; gap: 6px;
  padding: 6px 10px; border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  font-size: 12px; color: var(--dsw-alias-label-secondary);
}
.igs-stat-num { font-size: 15px; font-weight: 650; color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; }
.igs-stat-err .igs-stat-num { color: var(--dsw-alias-state-error-primary); }
.igs-zones-result { display: flex; flex-direction: column; gap: 10px; }
.igs-compare { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.igs-compare-item {
  padding: 8px 10px; border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  min-width: 0;
}
.igs-compare-label { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.igs-compare-value {
  display: flex; align-items: baseline; gap: 5px; flex-wrap: wrap;
  margin-top: 3px; font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums;
}
.igs-compare-before { color: var(--dsw-alias-label-secondary); font-weight: 400; text-decoration: line-through; text-decoration-thickness: 1px; opacity: 0.85; }
.igs-compare-value svg { color: var(--dsw-alias-label-secondary); align-self: center; }
.igs-compare-after { color: var(--dsw-alias-label-primary); }
.igs-zone-line { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.igs-zone-label { font-size: 11.5px; color: var(--dsw-alias-label-secondary); flex: none; }
.igs-zones-text {
  font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  word-break: break-word;
}
.igs-log-head { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); margin-bottom: 6px; }
.igs-log {
  display: flex; flex-direction: column; gap: 2px;
  max-height: 220px; overflow: auto;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px; line-height: 1.55;
}
.igs-log-line { display: flex; gap: 10px; white-space: pre-wrap; word-break: break-word; color: var(--dsw-alias-label-primary); }
.igs-log-time { flex: none; color: var(--dsw-alias-label-secondary); opacity: 0.7; font-variant-numeric: tabular-nums; }
.igs-log-line.ok { color: var(--dsw-alias-state-success-primary); }
.igs-log-line.err { color: var(--dsw-alias-state-error-primary); }
.igs-log-line.muted { color: var(--dsw-alias-label-secondary); }
.igs-history { display: flex; flex-direction: column; gap: 10px; padding: 16px 20px; }
.igs-history-list { display: flex; flex-direction: column; }
.igs-history-row {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 0; border-top: 1px solid var(--dsw-alias-border-l1);
  min-width: 0;
}
.igs-history-row:first-child { border-top: 0; }
.igs-history-icon { display: grid; place-items: center; flex: none; }
.igs-history-icon.ok { color: var(--dsw-alias-state-success-primary); }
.igs-history-icon.err { color: var(--dsw-alias-state-error-primary); }
.igs-history-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.igs-history-label { font-size: 13px; font-weight: 550; }
.igs-history-summary {
  font-size: 12px; color: var(--dsw-alias-label-secondary);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.igs-history-time { flex: none; font-size: 12px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.igs-footnote {
  display: flex; align-items: flex-start; gap: 8px;
  padding: 2px 2px 0;
  font-size: 11.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary);
}
.igs-footnote svg { margin-top: 1px; }
.igs-loading { display: flex; align-items: center; gap: 10px; padding: 32px 4px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.igs-load-error { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; color: var(--dsw-alias-state-error-primary); font-size: 13px; }
.igs-load-error span { flex: 1; min-width: 160px; }
.igs-spinner {
  display: inline-block; border-radius: 50%;
  border: 2px solid color-mix(in srgb, currentColor 25%, transparent);
  border-top-color: currentColor;
  animation: igs-spin 0.8s linear infinite;
  flex: none;
}
@keyframes igs-spin { to { transform: rotate(360deg); } }
.igs-tabs {
  display: inline-flex; align-self: flex-start; gap: 4px; padding: 4px;
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
}
.igs-tab {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  height: 34px; padding: 0 14px; border: 0; border-radius: 9px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  font-family: inherit; font-size: 13px; font-weight: 550;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.igs-tab:hover:not([aria-selected="true"]) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.igs-tab[aria-selected="true"] { background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
.igs-tab:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.igs-coach-intro {
  display: flex; align-items: flex-start; gap: 14px;
  padding: 20px;
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, var(--dsw-alias-border-l1));
  background: linear-gradient(135deg,
    color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)),
    color-mix(in srgb, var(--dsw-alias-state-success-primary) 7%, var(--dsw-alias-bg-layer-1)));
}
.igs-coach-intro-icon {
  width: 44px; height: 44px; border-radius: 13px; flex: none;
  display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);
}
.igs-coach-intro-text { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.igs-coach-intro-title { margin: 0; font-size: 18px; line-height: 1.3; font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-coach-intro-desc { margin: 0; font-size: 13px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.igs-coach-intro-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.igs-coach-model { display: flex; flex-direction: column; gap: 10px; padding: 11px 14px; }
.igs-coach-model-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.igs-coach-model-icon {
  width: 30px; height: 30px; border-radius: 9px; flex: none;
  display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
}
.igs-coach-model-main { flex: 1; min-width: 160px; display: flex; flex-direction: column; gap: 2px; }
.igs-coach-model-title { margin: 0; font-size: 13px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-coach-model-summary { font-size: 12px; line-height: 1.4; color: var(--dsw-alias-label-secondary); word-break: break-word; }
.igs-coach-model-form {
  display: flex; flex-direction: column; gap: 12px;
  padding-top: 14px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.igs-coach-model-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.igs-success {
  display: flex; align-items: flex-start; gap: 8px;
  padding: 9px 11px; border-radius: 9px;
  font-size: 12.5px; line-height: 1.5;
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, transparent);
}
.igs-success svg { margin-top: 1px; }
.igs-coach-toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 2fr);
  gap: 12px;
  align-items: end;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
}
.igs-coach-toolbar .igs-select { height: 36px; }
.igs-coach-toolbar .igs-textarea { min-height: 58px; font-size: 12.5px; }
.igs-coach-toolbar .igs-label { font-size: 12px; }
.igs-chat {
  display: flex; flex-direction: column; gap: 14px;
  padding: 20px 22px;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-l1));
  box-shadow: 0 18px 40px -34px color-mix(in srgb, var(--dsw-alias-brand-primary) 65%, transparent);
}
.igs-chat-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.igs-chat-head-icon {
  width: 34px; height: 34px; border-radius: 10px; flex: none;
  display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
}
.igs-chat-head-text { flex: 1; min-width: 180px; display: flex; flex-direction: column; gap: 2px; }
.igs-chat-title { margin: 0; font-size: 16px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-chat-hint { margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.igs-chat-new { flex: none; height: 32px; padding: 0 10px; font-size: 12px; }
.igs-chat-quick {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 10px 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.igs-chat-quick-label { font-size: 11.5px; font-weight: 600; color: var(--dsw-alias-label-secondary); margin-right: 2px; }
.igs-quick-chip {
  display: inline-flex; align-items: center; gap: 6px;
  height: 30px; padding: 0 11px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit; font-size: 12px; font-weight: 550;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}
.igs-quick-chip svg { color: var(--dsw-alias-brand-primary); }
.igs-quick-chip:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
}
.igs-quick-chip:disabled { opacity: 0.5; cursor: not-allowed; }
.igs-quick-chip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.igs-chat-messages {
  display: flex; flex-direction: column; gap: 12px;
  height: clamp(340px, 54vh, 640px);
  min-height: 320px;
  overflow-y: auto;
  padding: 4px 4px 4px 0;
  scroll-behavior: smooth;
}
.igs-chat-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  padding: 24px 12px; text-align: center;
  color: var(--dsw-alias-label-secondary);
}
.igs-chat-empty-title { font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.igs-chat-empty-desc { font-size: 12px; line-height: 1.5; }
.igs-chat-row { display: flex; align-items: flex-start; gap: 8px; }
.igs-chat-row.user { justify-content: flex-end; }
.igs-chat-avatar {
  width: 28px; height: 28px; border-radius: 9px; flex: none;
  display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
}
.igs-chat-bubble {
  max-width: min(82%, 760px);
  padding: 10px 12px;
  border-radius: 12px;
  font-size: 13px; line-height: 1.65;
  word-break: break-word;
}
.igs-chat-bubble.user {
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
  border-bottom-right-radius: 4px;
  white-space: pre-wrap;
}
.igs-chat-bubble.assistant {
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l1);
  border-bottom-left-radius: 4px;
}
.igs-chat-bubble.assistant .igs-md { font-size: 13px; line-height: 1.7; }
.igs-chat-bubble.assistant .igs-md h3 { font-size: 15px; margin: 14px 0 6px; }
.igs-chat-bubble.assistant .igs-md h4 { font-size: 14px; margin: 12px 0 5px; }
.igs-chat-bubble.assistant .igs-md h5 { font-size: 13px; margin: 10px 0 4px; }
.igs-chat-bubble.assistant .igs-md p { margin: 0 0 8px; }
.igs-chat-bubble.assistant .igs-md ul,
.igs-chat-bubble.assistant .igs-md ol { margin: 4px 0 10px; }
.igs-chat-pending { display: inline-flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); }
.igs-chat-input-row { display: flex; align-items: flex-end; gap: 10px; }
.igs-chat-input { flex: 1; min-width: 0; min-height: 64px; }
.igs-chat-send { flex: none; height: 38px; }
.igs-chat-msg-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 9px; }
.igs-chat-sync-btn {
  display: inline-flex; align-items: center; gap: 5px;
  height: 27px; padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit; font-size: 11.5px; font-weight: 550;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}
.igs-chat-sync-btn svg { color: var(--dsw-alias-brand-primary); }
.igs-chat-sync-btn:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
}
.igs-chat-sync-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.igs-chat-sync-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.igs-chat-syncbar {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding: 9px 10px 9px 12px;
  border-radius: 11px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent);
}
.igs-chat-syncbar-text { font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); flex: 1; min-width: 180px; }
.igs-chat-sync-main { flex: none; height: 32px; color: var(--dsw-alias-brand-primary); font-size: 12px; }
.igs-modal-backdrop {
  position: fixed; inset: 0; z-index: 1000;
  display: flex; align-items: center; justify-content: center;
  padding: 24px;
  background: rgba(10, 14, 22, 0.42);
}
.igs-modal {
  width: min(680px, 100%);
  max-height: min(84vh, 760px);
  display: flex; flex-direction: column;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  box-shadow: 0 28px 80px -24px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}
.igs-modal-head {
  display: flex; align-items: center; gap: 10px;
  padding: 15px 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.igs-modal-head > svg { color: var(--dsw-alias-brand-primary); }
.igs-modal-title { margin: 0; font-size: 15px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-modal-close { margin-left: auto; }
.igs-modal-body { padding: 16px 18px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
.igs-modal-foot {
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.igs-plan-intro { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.igs-plan-list { display: flex; flex-direction: column; gap: 8px; }
.igs-plan-item {
  display: flex; flex-direction: column; gap: 5px;
  padding: 11px 12px;
  border-radius: 11px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
}
.igs-plan-fields {
  display: grid;
  grid-template-columns: minmax(122px, 1fr) minmax(96px, 0.72fr) minmax(132px, 1fr) minmax(94px, 0.68fr);
  gap: 8px;
}
.igs-plan-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.igs-plan-field-label { font-size: 11px; font-weight: 550; color: var(--dsw-alias-label-secondary); }
.igs-plan-input { width: 100%; height: 34px; min-width: 0; font-size: 12px; }
.igs-plan-textarea { min-height: 60px; font-size: 12px; line-height: 1.5; padding: 7px 10px; }
.igs-plan-item .igs-plan-field + .igs-plan-field { margin-top: 2px; }
.igs-plan-item .igs-plan-structured { margin-top: 2px; }
.igs-plan-item-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.igs-plan-date { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; }
.igs-plan-type {
  font-size: 10.5px; font-weight: 600;
  padding: 2px 7px; border-radius: 999px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
}
.igs-plan-name { font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); flex: 1; min-width: 100px; }
.igs-plan-duration { font-size: 11.5px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.igs-plan-desc {
  font-size: 11.5px; line-height: 1.55;
  color: var(--dsw-alias-label-secondary);
  white-space: pre-wrap; overflow-wrap: anywhere;
  max-height: 130px; overflow-y: auto;
}
.igs-plan-structured { display: flex; align-items: center; gap: 5px; font-size: 11px; color: var(--dsw-alias-brand-primary); }
.igs-plan-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 18px 10px; text-align: center; color: var(--dsw-alias-label-secondary); }
.igs-plan-empty p { margin: 0; font-size: 12.5px; line-height: 1.6; }
.igs-plan-loading { display: flex; align-items: center; justify-content: center; gap: 9px; padding: 28px 12px; font-size: 13px; color: var(--dsw-alias-label-secondary); }
.igs-coach-config {
  display: flex; flex-direction: column; gap: 14px;
  padding: 20px;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
}
.igs-coach-config-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.igs-textarea {
  width: 100%; min-height: 72px; resize: vertical;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit; font-size: 13px; line-height: 1.55;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.igs-textarea::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.7; }
.igs-textarea:hover:not(:disabled) { border-color: var(--dsw-alias-label-secondary); }
.igs-textarea:focus-visible {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
}
.igs-textarea:disabled { opacity: 0.55; cursor: not-allowed; }
.igs-coach-actions { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.igs-coach-action {
  --igs-tone: var(--dsw-alias-brand-primary);
  display: flex; flex-direction: column; align-items: flex-start; gap: 9px;
  padding: 16px;
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-primary);
  font-family: inherit; text-align: left;
  cursor: pointer; min-width: 0;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.12s ease, opacity 0.15s ease;
}
.igs-coach-action:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--igs-tone) 38%, var(--dsw-alias-border-l1));
  box-shadow: 0 10px 24px -22px color-mix(in srgb, var(--dsw-alias-label-primary) 60%, transparent);
  transform: translateY(-1px);
}
.igs-coach-action:active:not(:disabled) { transform: translateY(0); }
.igs-coach-action:disabled { opacity: 0.55; cursor: not-allowed; }
.igs-coach-action:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.igs-coach-action-icon {
  width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center;
  color: var(--igs-tone);
  background: color-mix(in srgb, var(--igs-tone) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--igs-tone) 20%, transparent);
}
.igs-coach-action-title { font-size: 14px; font-weight: 650; line-height: 1.35; }
.igs-coach-action-desc { font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.igs-coach-ask { display: flex; align-items: flex-end; gap: 10px; }
.igs-coach-ask-field { flex: 1; min-width: 0; }
.igs-coach-ask-btn { flex: none; height: 38px; }
.igs-coach-loading {
  display: flex; align-items: center; gap: 12px;
  padding: 24px;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 13px; line-height: 1.5;
}
.igs-coach-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  padding: 32px 20px; text-align: center;
  border-radius: 16px;
  border: 1px dashed var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
}
.igs-coach-empty-title { margin: 4px 0 0; font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.igs-coach-empty-desc { margin: 0; font-size: 12.5px; line-height: 1.5; }
.igs-coach-result {
  display: flex; flex-direction: column; gap: 12px;
  padding: 22px;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
}
.igs-coach-result-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.igs-coach-result-icon {
  width: 34px; height: 34px; border-radius: 10px; flex: none;
  display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
}
.igs-coach-result-title { margin: 0; font-size: 16px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-coach-result-time { margin-left: auto; font-size: 12px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.igs-coach-meta { display: flex; flex-wrap: wrap; gap: 7px; }
.igs-chip {
  display: inline-flex; align-items: center;
  padding: 4px 9px; border-radius: 999px;
  font-size: 11.5px; line-height: 1.3;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
}
.igs-coach-history { display: flex; flex-direction: column; gap: 10px; padding: 16px 20px; }
.igs-coach-history-list { display: flex; flex-wrap: wrap; gap: 8px; }
.igs-history-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 10px; border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit; font-size: 12px; cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}
.igs-history-chip:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
.igs-history-chip[aria-pressed="true"] {
  color: var(--dsw-alias-brand-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-base));
}
.igs-history-chip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.igs-md { font-size: 14px; line-height: 1.75; color: var(--dsw-alias-label-primary); word-break: break-word; }
.igs-md > :first-child { margin-top: 0; }
.igs-md > :last-child { margin-bottom: 0; }
.igs-md h3 { margin: 20px 0 8px; font-size: 17px; line-height: 1.4; font-weight: 650; letter-spacing: -0.01em; color: var(--dsw-alias-label-primary); }
.igs-md h4 { margin: 16px 0 6px; font-size: 15px; line-height: 1.45; font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-md h5 { margin: 14px 0 5px; font-size: 14px; line-height: 1.45; font-weight: 600; color: var(--dsw-alias-label-primary); }
.igs-md p { margin: 0 0 10px; white-space: pre-wrap; }
.igs-md ul, .igs-md ol { margin: 6px 0 12px; padding-left: 22px; display: flex; flex-direction: column; gap: 4px; }
.igs-md li { line-height: 1.65; }
.igs-md li::marker { color: var(--dsw-alias-label-secondary); }
.igs-md strong { font-weight: 650; color: var(--dsw-alias-label-primary); }
.igs-md code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px; padding: 1px 5px; border-radius: 5px;
  background: var(--dsw-alias-bg-layer-2);
}
.igs-md pre {
  margin: 10px 0 14px; padding: 12px; border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  overflow: auto; font-size: 12px; line-height: 1.55;
}
.igs-md pre code { padding: 0; background: transparent; }
.igs-md blockquote {
  margin: 8px 0 12px; padding: 8px 12px;
  border-left: 3px solid var(--dsw-alias-brand-primary);
  border-radius: 0 8px 8px 0;
  background: var(--dsw-alias-bg-base);
}
.igs-md blockquote p { margin: 4px 0; }
.igs-md hr { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 16px 0; }
.igs-md-table-wrap { margin: 8px 0 14px; overflow-x: auto; }
.igs-md table { border-collapse: collapse; width: 100%; font-size: 12.5px; }
.igs-md th, .igs-md td { border: 1px solid var(--dsw-alias-border-l1); padding: 6px 8px; text-align: left; vertical-align: top; }
.igs-md th { background: var(--dsw-alias-bg-layer-2); font-weight: 600; }
.igs-course-hero { display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
.igs-course-heading { margin: 0; font-size: 21px; line-height: 1.25; font-weight: 680; letter-spacing: -0.015em; }
.igs-course-sub { margin: 5px 0 0; font-size: 12.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.igs-course-hero-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.igs-course-hero-actions .igs-btn { height: 34px; padding: 0 12px; font-size: 12.5px; border-radius: 9px; }
.igs-course-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.igs-course-search { flex: 1 1 320px; min-width: 210px; }
.igs-course-sort { width: auto; min-width: 168px; flex: none; }
.igs-course-filter-card {
  display: flex; flex-direction: column; gap: 9px;
  padding: 13px 15px; border-radius: 15px;
  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1);
}
.igs-course-filter-row { display: flex; align-items: flex-start; gap: 10px; }
.igs-course-filter-title { flex: none; width: 34px; padding-top: 5px; font-size: 12px; font-weight: 650; color: var(--dsw-alias-label-secondary); }
.igs-course-chips { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }
.igs-course-chip {
  display: inline-flex; align-items: center; gap: 5px;
  min-height: 28px; padding: 3px 10px; border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 1.3;
  cursor: pointer; transition: background .15s ease, color .15s ease, border-color .15s ease;
}
.igs-course-chip:hover { border-color: var(--dsw-alias-brand-primary); }
.igs-course-chip.is-active { background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); font-weight: 600; }
.igs-course-chip-count { font-size: 10.5px; opacity: .68; font-variant-numeric: tabular-nums; }
.igs-course-filter-foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 12px; color: var(--dsw-alias-label-secondary); }
.igs-course-syncbar {
  position: sticky; top: 8px; z-index: 4;
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding: 11px 14px; border-radius: 14px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 94%, transparent);
  backdrop-filter: blur(10px);
  border: 1px solid var(--dsw-alias-border-l2);
  box-shadow: 0 8px 24px -20px color-mix(in srgb, var(--dsw-alias-label-primary) 50%, transparent);
}
.igs-course-syncinfo { display: flex; flex-direction: column; gap: 2px; min-width: 170px; font-size: 11.5px; line-height: 1.45; color: var(--dsw-alias-label-secondary); }
.igs-course-syncinfo strong { font-size: 13px; color: var(--dsw-alias-label-primary); }
.igs-course-sync-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.igs-course-sync-actions .igs-btn { height: 33px; padding: 0 11px; font-size: 12px; border-radius: 9px; }
.igs-course-check { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dsw-alias-label-secondary); cursor: pointer; white-space: nowrap; }
.igs-course-check input, .igs-course-select { accent-color: var(--dsw-alias-brand-primary); cursor: pointer; }
.igs-course-resultline { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding: 0 2px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.igs-course-selected-hint { color: var(--dsw-alias-brand-primary); font-weight: 600; }
.igs-course-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; align-items: stretch; }
.igs-course-card {
  display: flex; flex-direction: column; gap: 8px; min-width: 0;
  padding: 13px 13px 11px; border-radius: 14px; cursor: pointer;
  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1);
  transition: border-color .15s ease, box-shadow .15s ease, transform .1s ease;
}
.igs-course-card:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1)); box-shadow: 0 12px 26px -22px color-mix(in srgb, var(--dsw-alias-label-primary) 60%, transparent); transform: translateY(-1px); }
.igs-course-card.is-selected { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.igs-course-card-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.igs-course-select { width: 16px; height: 16px; margin: 0; flex: none; }
.igs-course-cat { display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 999px; font-size: 10.5px; line-height: 1.35; font-weight: 650; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); }
.igs-course-card-duration { font-size: 11.5px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.igs-course-origin { display: inline-flex; padding: 2px 6px; border-radius: 6px; font-size: 10.5px; line-height: 1.35; font-weight: 600; }
.igs-course-origin.edited { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent); }
.igs-course-origin.custom { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.igs-course-card-title { margin: 0; font-size: 15px; line-height: 1.42; font-weight: 650; overflow-wrap: anywhere; }
.igs-course-profile { display: block; width: 100%; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 72%, transparent); }
.igs-course-profile-empty { width: 100%; border-radius: 9px; background: var(--dsw-alias-bg-layer-2); }
.igs-course-card-desc { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 37px; overflow-wrap: anywhere; }
.igs-course-card-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; min-height: 22px; }
.igs-course-np { font-size: 11.5px; font-weight: 650; font-variant-numeric: tabular-nums; }
.igs-course-zone-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.igs-course-tag { font-size: 10.5px; line-height: 1.35; padding: 2px 6px; border-radius: 6px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.igs-course-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-l1); }
.igs-course-sync-state { font-size: 10.5px; line-height: 1.4; font-weight: 550; color: var(--dsw-alias-label-secondary); min-width: 0; }
.igs-course-sync-state.state-synced { color: var(--dsw-alias-state-success-primary); }
.igs-course-sync-state.state-modified { color: var(--dsw-alias-state-warn-primary); }
.igs-course-card-actions { display: flex; align-items: center; gap: 5px; flex: none; }
.igs-course-card-actions .igs-btn { height: 28px; padding: 0 8px; font-size: 11.5px; border-radius: 7px; }
.igs-course-more { display: flex; justify-content: center; padding: 3px 0; }
.igs-course-more .igs-btn { height: 34px; font-size: 12.5px; }
.igs-course-empty { padding: 44px 16px; text-align: center; font-size: 13px; color: var(--dsw-alias-label-secondary); border: 1px dashed var(--dsw-alias-border-l2); border-radius: 14px; }
.igs-course-footnote { display: flex; align-items: flex-start; gap: 8px; font-size: 11.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.igs-course-footnote svg { margin-top: 1px; }
.igs-course-toast { display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 11px; font-size: 12.5px; line-height: 1.5; color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, transparent); border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 24%, transparent); overflow-wrap: anywhere; }
.igs-course-toast svg { margin-top: 1px; flex: none; }
.igs-course-editor-loading { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--dsw-alias-label-secondary); }
.igs-course-editor-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.igs-course-editor-bar > .igs-btn { height: 33px; padding: 0 11px; font-size: 12px; border-radius: 9px; }
.igs-course-editor-heading { flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.igs-course-id { font-size: 11.5px; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; overflow-wrap: anywhere; }
.igs-course-editor-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.igs-course-editor-actions .igs-btn { height: 34px; padding: 0 11px; font-size: 12px; border-radius: 9px; }
.igs-course-editor-card { display: flex; flex-direction: column; gap: 16px; padding: 18px; border-radius: 16px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); }
.igs-course-editor-summary { display: flex; flex-direction: column; gap: 10px; }
.igs-course-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.igs-course-chip-static { display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 550; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.igs-course-note { margin: 0; font-size: 11.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.igs-course-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 14px; }
.igs-course-span2 { grid-column: 1 / -1; }
.igs-course-textarea { height: auto; min-height: 80px; padding: 10px 12px; resize: vertical; line-height: 1.55; }
.igs-course-blocks-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.igs-course-subheading { margin: 0 0 3px; font-size: 15px; font-weight: 650; line-height: 1.4; }
.igs-course-blocks-head .igs-btn { height: 32px; padding: 0 11px; font-size: 12px; border-radius: 8px; }
.igs-course-block-list { display: flex; flex-direction: column; gap: 8px; }
.igs-course-block-row { display: grid; grid-template-columns: 24px 92px 150px minmax(190px, 1fr) auto; align-items: center; gap: 8px; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; background: var(--dsw-alias-bg-base); }
.igs-course-block-num { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; font-size: 11px; font-weight: 650; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); font-variant-numeric: tabular-nums; }
.igs-course-block-row .igs-input, .igs-course-block-row .igs-select { height: 34px; font-size: 12.5px; border-radius: 8px; }
.igs-course-block-duration { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.igs-course-block-duration .igs-input { width: 100%; }
.igs-course-block-clock { font-size: 10.5px; line-height: 1.2; color: var(--dsw-alias-label-secondary); white-space: nowrap; font-variant-numeric: tabular-nums; }
.igs-course-block-power { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.igs-course-block-power .igs-input { width: 74px; flex: none; }
.igs-course-zone-tag { padding: 2px 6px; border-radius: 6px; font-size: 10.5px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); white-space: nowrap; }
.igs-course-block-free { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.igs-course-block-actions { display: flex; justify-content: flex-end; gap: 4px; }
.igs-course-block-actions button { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 1; cursor: pointer; }
.igs-course-block-actions button:hover:not(:disabled) { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.igs-course-block-actions button:disabled { opacity: .3; cursor: not-allowed; }
.igs-course-editor-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l1); }
.igs-course-save-state { font-size: 12px; color: var(--dsw-alias-label-secondary); }

/* Vibrant cycling-dashboard skin: bright zone gradients on deep navy charts. */
.igs-course-hero .igs-course-heading {
  background: linear-gradient(110deg, #F97316 0%, #F43F5E 42%, #8B5CF6 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.igs-course-hero { padding-left: 13px; position: relative; }
.igs-course-hero::before {
  content: ''; position: absolute; left: 0; top: 3px; bottom: 3px; width: 4px; border-radius: 999px;
  background: linear-gradient(180deg, #22D3EE, #6366F1 48%, #EC4899);
  box-shadow: 0 0 14px rgba(99,102,241,.5);
}
.igs-course-chip { transition: background .15s ease, color .15s ease, border-color .15s ease, box-shadow .15s ease; }
.igs-course-chip:hover { border-color: #818CF8; color: #4F46E5; }
.igs-course-chip.is-active {
  border-color: transparent; color: #FFFFFF;
  background: linear-gradient(135deg, #4F46E5, #0EA5E9);
  box-shadow: 0 5px 14px -7px rgba(79,70,229,.75);
}
.igs-course-chip.is-active .igs-course-chip-count { opacity: .82; }
.igs-course-cat {
  color: #F8FAFC; background: linear-gradient(135deg, #4F46E5, #0891B2);
}
.igs-course-card {
  position: relative; overflow: hidden; border-radius: 16px;
  border-color: color-mix(in srgb, #6366F1 17%, var(--dsw-alias-border-l1));
  background: linear-gradient(160deg,
    color-mix(in srgb, #6366F1 4%, var(--dsw-alias-bg-layer-1)),
    var(--dsw-alias-bg-layer-1) 52%);
  box-shadow: 0 10px 24px -24px rgba(49,46,129,.55);
}
.igs-course-card::before {
  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px;
  background: linear-gradient(90deg, #38BDF8, #34D399 25%, #FACC15 48%, #FB923C 68%, #FB7185 84%, #A855F7);
  opacity: .9;
}
.igs-course-card:hover {
  border-color: color-mix(in srgb, #6366F1 55%, var(--dsw-alias-border-l1));
  box-shadow: 0 18px 34px -24px rgba(79,70,229,.58);
  transform: translateY(-2px);
}
.igs-course-card.is-selected {
  border-color: #6366F1;
  box-shadow: 0 0 0 2px rgba(99,102,241,.2), 0 18px 34px -24px rgba(79,70,229,.6);
}
.igs-course-profile {
  border-radius: 11px;
  background:
    radial-gradient(120% 135% at 8% 0%, rgba(56,189,248,.22), transparent 42%),
    radial-gradient(100% 125% at 100% 100%, rgba(168,85,247,.2), transparent 48%),
    linear-gradient(155deg, #080D21 0%, #101A3A 55%, #17143B 100%);
  box-shadow: inset 0 0 0 1px rgba(148,163,184,.15), 0 12px 24px -20px rgba(37,99,235,.8);
}
.igs-course-profile-empty {
  background:
    radial-gradient(120% 135% at 8% 0%, rgba(56,189,248,.2), transparent 42%),
    linear-gradient(155deg, #080D21, #17143B);
  box-shadow: inset 0 0 0 1px rgba(148,163,184,.15);
}
.igs-course-profile-rich polygon { filter: drop-shadow(0 0 .7px rgba(255,255,255,.3)); }
.igs-course-zone-dot { box-shadow: 0 0 0 2px rgba(255,255,255,.5), 0 0 9px rgba(99,102,241,.55); }
.igs-course-card-title { letter-spacing: -.01em; }
.igs-course-card:hover .igs-course-card-title { color: color-mix(in srgb, #4F46E5 62%, var(--dsw-alias-label-primary)); }
.igs-course-origin.edited { color: #B45309; background: rgba(245,158,11,.15); }
.igs-course-origin.custom { color: #047857; background: rgba(16,185,129,.14); }
.igs-course-sync-state.state-synced { color: #059669; font-weight: 600; }
.igs-course-sync-state.state-modified { color: #D97706; font-weight: 600; }
.igs-course-syncbar {
  border-color: color-mix(in srgb, #6366F1 26%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 93%, transparent);
}

/* Compact two-column editor with a sticky live chart. */
.igs-shell:has(.igs-course-editor-layout) { gap: 13px; padding-top: 20px; }
.igs-course-editor-bar { gap: 8px; }
.igs-course-editor-heading { flex-direction: row; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.igs-course-editor-heading .igs-course-heading { font-size: 19px; }
.igs-course-editor-layout {
  display: grid; grid-template-columns: minmax(0, 1fr) 312px;
  gap: 12px; align-items: start; min-width: 0;
}
.igs-course-meta-card { display: contents; }
.igs-course-editor-layout .igs-course-form-grid {
  grid-column: 1; grid-row: 1;
  padding: 12px 14px 13px; border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1);
  gap: 8px 12px;
}
.igs-course-info-title {
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding-bottom: 2px;
}
.igs-course-info-title .igs-course-subheading { margin: 0; font-size: 14px; }
.igs-course-form-grid .igs-field { gap: 3px; }
.igs-course-form-grid .igs-label { font-size: 11.5px; }
.igs-course-form-grid .igs-input { height: 33px; font-size: 13px; border-radius: 8px; padding: 0 10px; }
.igs-course-form-grid .igs-course-textarea { height: auto; min-height: 58px; padding: 7px 10px; line-height: 1.45; }
.igs-course-editor-layout .igs-course-blocks-card {
  grid-column: 1; grid-row: 2;
  padding: 12px 14px 13px; gap: 9px; border-radius: 14px;
}
.igs-course-blocks-head { align-items: center; }
.igs-course-blocks-head .igs-course-subheading { font-size: 14px; margin-bottom: 1px; }
.igs-course-blocks-head .igs-course-note { font-size: 11px; }
.igs-course-blocks-head .igs-btn { height: 30px; font-size: 12px; border-radius: 8px; }
.igs-course-block-list { gap: 6px; }
.igs-course-block-row {
  grid-template-columns: 22px 82px 132px minmax(150px, 1fr) auto;
  gap: 6px; padding: 5px 7px; border-radius: 10px;
}
.igs-course-block-num { width: 22px; height: 22px; border-radius: 6px; font-size: 10.5px; }
.igs-course-block-row .igs-input, .igs-course-block-row .igs-select {
  height: 31px; font-size: 12px; border-radius: 7px; padding: 0 8px;
}
.igs-course-block-duration { flex-direction: row; align-items: center; gap: 5px; }
.igs-course-block-duration .igs-input { width: 64px; flex: none; }
.igs-course-block-clock { font-size: 10px; }
.igs-course-block-power { gap: 5px; font-size: 11.5px; }
.igs-course-block-power .igs-input { width: 62px; }
.igs-course-zone-tag { font-weight: 600; color: var(--dsw-alias-label-primary); }
.igs-course-block-actions button { width: 25px; height: 25px; border-radius: 6px; font-size: 12px; }
.igs-course-editor-foot { padding-top: 9px; gap: 8px; }
.igs-course-save-state { font-size: 11.5px; }
.igs-course-editor-foot .igs-btn { height: 32px; padding: 0 12px; font-size: 12px; border-radius: 9px; }
.igs-course-editor-actions .igs-btn { height: 32px; padding: 0 10px; font-size: 11.5px; border-radius: 8px; }
.igs-course-editor-bar > .igs-btn { height: 31px; padding: 0 10px; font-size: 11.5px; border-radius: 8px; }

.igs-course-editor-summary {
  grid-column: 2; grid-row: 1 / span 2;
  position: sticky; top: 8px; z-index: 3;
  display: flex; flex-direction: column; gap: 9px;
  padding: 13px; border-radius: 16px; color: #E2E8F0;
  background:
    radial-gradient(120% 80% at 100% 0%, rgba(168,85,247,.25), transparent 48%),
    radial-gradient(110% 80% at 0% 100%, rgba(56,189,248,.2), transparent 50%),
    linear-gradient(160deg, #080D21 0%, #111936 58%, #17143A 100%);
  border: 1px solid rgba(129,140,248,.38);
  box-shadow: 0 20px 38px -28px rgba(49,46,129,.85), inset 0 1px 0 rgba(255,255,255,.08);
}
.igs-course-preview-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.igs-course-preview-heading { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.igs-course-preview-kicker { font-size: 10px; line-height: 1.2; font-weight: 750; letter-spacing: .13em; color: #7DD3FC; }
.igs-course-preview-title { margin: 0; font-size: 15px; line-height: 1.4; font-weight: 650; color: #F8FAFC; overflow-wrap: anywhere; }
.igs-course-preview-live {
  flex: none; margin-top: 1px; padding: 3px 7px; border-radius: 999px;
  font-size: 10px; line-height: 1.35; font-weight: 650; white-space: nowrap;
  color: #6EE7B7; background: rgba(16,185,129,.14); border: 1px solid rgba(52,211,153,.25);
}
.igs-course-preview-live.is-dirty {
  color: #FDE047; background: rgba(250,204,21,.12); border-color: rgba(250,204,21,.3);
  box-shadow: 0 0 14px -4px rgba(250,204,21,.45);
}
.igs-course-editor-summary .igs-course-badges { gap: 5px; }
.igs-course-editor-summary .igs-course-chip-static {
  font-size: 10.5px; color: #E2E8F0; background: rgba(148,163,184,.15);
  box-shadow: inset 0 0 0 1px rgba(226,232,240,.08);
}
.igs-course-editor-summary .igs-course-origin.edited { color: #FDE68A; background: rgba(250,204,21,.14); }
.igs-course-editor-summary .igs-course-origin.custom { color: #86EFAC; background: rgba(52,211,153,.14); }
.igs-course-preview-chart-wrap {
  padding: 5px 5px 4px; border-radius: 12px; background: #060A1A;
  border: 1px solid rgba(129,140,248,.22);
  box-shadow: inset 0 0 26px rgba(59,130,246,.13), 0 10px 24px -20px rgba(59,130,246,.65);
}
.igs-course-preview-chart-wrap .igs-course-profile {
  border-radius: 9px; box-shadow: none;
  background:
    linear-gradient(rgba(148,163,184,.07) 1px, transparent 1px) 0 0 / 100% 33.33%,
    radial-gradient(120% 135% at 8% 0%, rgba(56,189,248,.24), transparent 44%),
    radial-gradient(100% 125% at 100% 100%, rgba(168,85,247,.24), transparent 48%),
    linear-gradient(160deg, #080D21 0%, #101A3A 56%, #17143B 100%);
}
.igs-course-preview-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.igs-course-preview-stat {
  display: flex; flex-direction: column; gap: 2px; min-width: 0;
  padding: 6px 8px; border-radius: 9px;
  background: rgba(148,163,184,.1); border: 1px solid rgba(148,163,184,.13);
}
.igs-course-preview-stat span { font-size: 9.5px; line-height: 1.3; color: #94A3B8; }
.igs-course-preview-stat strong { font-size: 12px; line-height: 1.35; font-weight: 650; color: #F8FAFC; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.igs-course-zone-legend { display: flex; flex-wrap: wrap; gap: 4px 6px; }
.igs-course-zone-legend-item {
  display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px 2px 4px;
  border-radius: 6px; background: rgba(148,163,184,.09);
  font-size: 10px; line-height: 1.4; color: #CBD5E1; white-space: nowrap;
}
.igs-course-zone-legend-item i { display: block; width: 10px; height: 10px; border-radius: 3px; flex: none; box-shadow: 0 0 8px rgba(255,255,255,.15); }
.igs-course-editor-summary .igs-course-note { font-size: 10.5px; line-height: 1.5; color: #94A3B8; }

/* Final theme: clean white charts, flat Zwift-style zone colors, no gradients. */
.igs-course-hero .igs-course-heading {
  background: none; -webkit-background-clip: border-box; background-clip: border-box;
  -webkit-text-fill-color: currentColor; color: var(--dsw-alias-label-primary);
}
.igs-course-hero::before { background: #2563EB; box-shadow: none; }
.igs-course-hero .igs-course-heading { color: #0F172A; }
.igs-course-chip:hover { border-color: #60A5FA; color: #1D4ED8; }
.igs-course-chip.is-active { background: #2563EB; border-color: #2563EB; color: #FFFFFF; box-shadow: none; }
.igs-course-cat { background: #2563EB; color: #FFFFFF; }
.igs-course-card {
  background: var(--dsw-alias-bg-layer-1); border-color: var(--dsw-alias-border-l1);
  box-shadow: none;
}
.igs-course-card::before { display: none; }
.igs-course-card:hover {
  border-color: var(--dsw-alias-border-l2); box-shadow: 0 10px 20px -19px rgba(15,23,42,.28);
  transform: translateY(-1px);
}
.igs-course-card.is-selected { border-color: #2563EB; box-shadow: 0 0 0 2px rgba(37,99,235,.14); }
.igs-course-card:hover .igs-course-card-title { color: var(--dsw-alias-label-primary); }
.igs-course-syncbar {
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 96%, transparent);
  border-color: var(--dsw-alias-border-l2);
}
.igs-course-profile {
  background: #FFFFFF; border: 1px solid #E2E8F0;
  box-shadow: 0 1px 2px rgba(15,23,42,.04);
}
.igs-course-profile-empty { background: #F8FAFC; border: 1px solid #E2E8F0; box-shadow: none; }
.igs-course-profile-rich polygon { filter: none; }
.igs-course-zone-dot { box-shadow: none; }
.igs-course-origin.edited { color: #B45309; background: #FEF3C7; }
.igs-course-origin.custom { color: #047857; background: #D1FAE5; }
.igs-course-editor-layout { grid-template-columns: minmax(0, 1fr) 372px; }
.igs-course-editor-summary {
  gap: 10px; padding: 15px; color: #334155;
  background: #FFFFFF; border: 1px solid var(--dsw-alias-border-l2);
  box-shadow: 0 10px 24px -22px rgba(15,23,42,.28);
}
.igs-course-preview-title { font-size: 16px; color: var(--dsw-alias-label-primary); }
.igs-course-preview-kicker { font-size: 10.5px; color: #2563EB; }
.igs-course-preview-live {
  color: #047857; background: #ECFDF5; border: 1px solid #A7F3D0;
}
.igs-course-preview-live.is-dirty {
  color: #92400E; background: #FEF3C7; border-color: #FCD34D; box-shadow: none;
}
.igs-course-editor-summary .igs-course-chip-static {
  color: #475569; background: #F1F5F9; box-shadow: none;
}
.igs-course-editor-summary .igs-course-origin.edited { color: #B45309; background: #FEF3C7; }
.igs-course-editor-summary .igs-course-origin.custom { color: #047857; background: #D1FAE5; }
.igs-course-preview-chart-wrap {
  padding: 3px; border-radius: 12px; background: #FFFFFF;
  border: 1px solid #E2E8F0; box-shadow: none;
}
.igs-course-preview-chart-wrap .igs-course-profile {
  border: 0; border-radius: 9px; box-shadow: none; background: #FFFFFF;
}
.igs-course-preview-stats { gap: 7px; }
.igs-course-preview-stat {
  padding: 7px 9px; background: #F8FAFC; border: 1px solid #E2E8F0;
}
.igs-course-preview-stat span { font-size: 10.5px; color: #64748B; }
.igs-course-preview-stat strong { font-size: 13.5px; color: #0F172A; }
.igs-course-zone-legend { gap: 5px 7px; }
.igs-course-zone-legend-item {
  gap: 5px; padding: 3px 7px 3px 5px; font-size: 11px;
  background: #F1F5F9; color: #475569;
}
.igs-course-zone-legend-item i { width: 11px; height: 11px; box-shadow: none; }
.igs-course-editor-summary .igs-course-note { font-size: 11px; color: #64748B; }
.igs-course-zone-tag {
  padding: 2px 7px; background: #F1F5F9; color: #334155;
  border-left: 3px solid transparent;
}
.igs-course-ftp-chip {
  display: inline-flex; align-items: center; gap: 5px;
  height: 30px; padding: 0 10px; border-radius: 999px;
  font-size: 11.5px; font-weight: 650; white-space: nowrap;
  color: #475569; background: #F1F5F9; border: 1px solid #E2E8F0;
  font-variant-numeric: tabular-nums;
}
.igs-course-ftp-chip.is-ready { color: #1D4ED8; background: #EFF6FF; border-color: #BFDBFE; }
.igs-course-ftp-chip svg { flex: none; }
.igs-course-profile-wrap { position: relative; width: 100%; min-width: 0; }
.igs-course-profile-wrap .igs-course-profile { cursor: crosshair; }
.igs-course-profile-wrap .igs-course-profile:focus-visible {
  outline: 2px solid #2563EB; outline-offset: 2px;
}
.igs-course-profile-bar { transition: opacity .12s ease; }
.igs-course-profile.is-hovering .igs-course-profile-bar { opacity: .38; }
.igs-course-profile.is-hovering .igs-course-profile-bar.is-hovered {
  opacity: 1; stroke: #0F172A; stroke-width: 1.4px; vector-effect: non-scaling-stroke;
}
.igs-course-profile-tip {
  position: absolute; top: 5px; z-index: 5; width: max-content;
  min-width: 176px; max-width: calc(100% - 12px);
  transform: translateX(-50%); pointer-events: none;
  padding: 6px 9px 7px; border-radius: 9px;
  color: #0F172A; background: #FFFFFF; border: 1px solid #CBD5E1;
  box-shadow: 0 8px 20px -14px rgba(15,23,42,.38);
  font-size: 10.5px; line-height: 1.35;
}
.igs-course-profile-tip.is-detailed {
  top: 8px; min-width: 208px; padding: 9px 12px 10px; border-radius: 11px;
  font-size: 12px; box-shadow: 0 10px 24px -16px rgba(15,23,42,.42);
}
.igs-course-profile-tip-head {
  display: flex; align-items: center; gap: 5px; margin-bottom: 4px; white-space: nowrap;
}
.igs-course-profile-tip-head i { width: 8px; height: 8px; border-radius: 2px; flex: none; }
.igs-course-profile-tip-head strong { font-weight: 700; color: #0F172A; }
.igs-course-profile-tip-head span {
  margin-left: auto; padding-left: 12px; font-weight: 650;
  color: #475569; font-variant-numeric: tabular-nums;
}
.igs-course-profile-tip-data {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;
  padding-top: 4px; border-top: 1px solid #E2E8F0;
}
.igs-course-profile-tip.is-detailed .igs-course-profile-tip-data { gap: 12px; padding-top: 6px; }
.igs-course-profile-tip-data div { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.igs-course-profile-tip-data span { font-size: .9em; color: #64748B; white-space: nowrap; }
.igs-course-profile-tip-data strong {
  color: #0F172A; font-weight: 650; white-space: nowrap; font-variant-numeric: tabular-nums;
}
@container (max-width: 900px) {
  .igs-accounts, .igs-actions { grid-template-columns: 1fr; }
  .igs-compare { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .igs-coach-actions { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .igs-coach-toolbar { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .igs-coach-toolbar > .igs-field:last-child { grid-column: 1 / -1; }
  .igs-plan-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .igs-course-block-row { grid-template-columns: 24px 88px 135px minmax(0, 1fr) auto; }
}
@container (max-width: 620px) {
  .igs-shell { padding: 18px 16px 40px; gap: 16px; }
  .igs-header { align-items: stretch; }
  .igs-header-actions { width: 100%; justify-content: space-between; }
  .igs-compare { grid-template-columns: 1fr; }
  .igs-job-time { margin-left: 0; width: 100%; }
  .igs-tabs { width: 100%; }
  .igs-tab { flex: 1; }
  .igs-coach-config-grid { grid-template-columns: 1fr; }
  .igs-coach-actions { grid-template-columns: 1fr; }
  .igs-coach-toolbar { grid-template-columns: 1fr; }
  .igs-coach-toolbar > .igs-field:last-child { grid-column: auto; }
  .igs-coach-ask { flex-direction: column; align-items: stretch; }
  .igs-coach-ask-btn { width: 100%; }
  .igs-coach-result-time { margin-left: 0; width: 100%; }
  .igs-chat { padding: 16px; }
  .igs-chat-messages { height: 56vh; min-height: 280px; }
  .igs-chat-bubble { max-width: 94%; }
  .igs-chat-input-row { flex-direction: column; align-items: stretch; }
  .igs-chat-send { width: 100%; }
  .igs-modal-backdrop { padding: 12px; }
  .igs-modal { max-height: 88vh; }
  .igs-modal-foot { flex-wrap: wrap; }
  .igs-course-filter-row { flex-direction: column; gap: 5px; }
  .igs-course-filter-title { width: auto; padding-top: 0; }
  .igs-course-syncbar { position: static; }
  .igs-course-form-grid { grid-template-columns: 1fr; }
  .igs-course-span2 { grid-column: auto; }
  .igs-course-block-row { grid-template-columns: 24px minmax(0, 1fr) auto; align-items: start; }
  .igs-course-block-num { grid-row: 1 / span 2; }
  .igs-course-block-type { grid-column: 2; grid-row: 1; }
  .igs-course-block-duration { grid-column: 2; grid-row: 2; flex-direction: row; align-items: center; }
  .igs-course-block-duration .igs-input { width: 96px; }
  .igs-course-block-power { grid-column: 2 / span 2; }
  .igs-course-block-free { grid-column: 2 / span 2; }
  .igs-course-block-actions { grid-column: 3; grid-row: 1; }
}
@container (max-width: 900px) {
  .igs-shell:has(.igs-course-editor-layout) { gap: 12px; padding-top: 18px; }
  .igs-course-editor-layout { grid-template-columns: 1fr; }
  .igs-course-editor-layout .igs-course-editor-summary {
    grid-column: 1; grid-row: 1; position: static;
  }
  .igs-course-editor-layout .igs-course-form-grid { grid-column: 1; grid-row: 2; }
  .igs-course-editor-layout .igs-course-blocks-card { grid-column: 1; grid-row: 3; }
}
@media (prefers-reduced-motion: reduce) {
  .igs-page *, .igs-page *::before, .igs-page *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
  .igs-progress.is-running .igs-progress-bar { animation: none !important; width: 100%; transform: none; opacity: 0.55; }
}
`;

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh: ZH, en: EN }),
          'intervalssync-panel: dictionaries',
        );
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('main', () =>
          ctx.slots.register(
            {
              name: 'main',
              key: 'intervalssync',
              locale: NS,
            },
            Panel,
          ),
        );
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: 'intervalssync',
              order: 5,
              label: () => t('panel'),
              locale: NS,
            },
            PanelIcon,
          ),
        );
      },
    };
  },
});
