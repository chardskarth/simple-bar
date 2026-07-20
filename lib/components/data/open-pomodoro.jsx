import * as Uebersicht from 'uebersicht'
import * as DataWidget from './data-widget.jsx'
import * as DataWidgetLoader from './data-widget-loader.jsx'
import { Playing as IconPlaying } from '../icons/icons.jsx'
import useWidgetRefresh from '../../hooks/use-widget-refresh'
import * as Utils from '../../utils'
import { startPomo, getPomoStatus, finishPomo } from '../../pomodoro.js'
import { useSimpleBarContext } from '../simple-bar-context.jsx'

export { openPomodoroStyles as styles } from '../../styles/components/data/open-pomodoro'

const { React } = Uebersicht;

const DEFAULT_REFRESH_FREQUENCY = 1000

const isPomodoroStatusStopped = (pomoStatusPercentR) => pomoStatusPercentR == ""

const tryToStartPomodoro = async () => {
  const pomodoroStatus = await getPomoStatus("%r")
  const isStopped = isPomodoroStatusStopped(pomodoroStatus)

  if (isStopped) {
    Utils.notification('Starting pomodoro...')
    await startPomo()
  } else {
    Utils.notification('Pomodoro already started... finishing now')
    await finishPomo()
  }
}

export const Widget = () => {
  const { displayIndex, settings } = useSimpleBarContext()
  const { widgets: { openPomodoroWidget }, openPomodoroWidgetOptions } = settings
  const { refreshFrequency, pomodoroDuration } = openPomodoroWidgetOptions

  const visible = openPomodoroWidget;

  const [state, setState] = React.useState({
    isStopped: true,
    statusText: "loading",
    loading: true
  })
///  const [loading, setLoading] = React.useState(visible)

  const getPomodoroStatus = React.useCallback(async () => {
    if (!visible) return;

    const [statusText] = await Promise.all([ getPomoStatus("%r"), ])
    //const [statusText] = ["asdf"]
    setState({
      isStopped: isPomodoroStatusStopped(statusText),
      statusText: (statusText == "" ? "Pomo Not Started" : statusText),
      loading: false
    })
  })

  const refresh = React.useMemo(
    () =>
      Utils.getRefreshFrequency(refreshFrequency, DEFAULT_REFRESH_FREQUENCY),
    [refreshFrequency]
  );

  useWidgetRefresh(visible, getPomodoroStatus, refresh)

  const onClick = React.useCallback(async (e) => {
    Utils.clickEffect(e)
    await tryToStartPomodoro()
    getPomodoroStatus()
  })

  const { isStopped, statusText, loading } = state

  if (loading) return <DataWidgetLoader.Widget className="openpomodoro openpomodoro--loading" />
  const classes = Utils.classNames('openpomodoro', {
    'openpomodoro--notstarted': isStopped,
    'openpomodoro--started': !isStopped,
  })

  return (
    <DataWidget.Widget {...{ classes, onClick }} disableSlider>
      {!isStopped && <IconPlaying />}
      {statusText}
    </DataWidget.Widget>
  )
}



Widget.displayName = "Open Pomodoro"



