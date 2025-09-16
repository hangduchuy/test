import { Menu } from 'antd';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import {
  NAV_STYLE_ABOVE_HEADER,
  NAV_STYLE_BELOW_HEADER,
  NAV_STYLE_DEFAULT_HORIZONTAL,
  NAV_STYLE_INSIDE_HEADER_HORIZONTAL,
} from '../../constants/ThemeSetting';

const { SubMenu } = Menu;
const MenuItemGroup = Menu.ItemGroup;

const HorizontalNav = () => {
  const { t } = useTranslation();

  const navStyle = useSelector(({ settings }) => settings.navStyle);
  const { pathname } = useSelector(({ common }) => common);

  const getNavStyleSubMenuClass = (navStyle) => {
    switch (navStyle) {
      case NAV_STYLE_DEFAULT_HORIZONTAL:
        return 'gx-menu-horizontal gx-submenu-popup-curve';
      case NAV_STYLE_INSIDE_HEADER_HORIZONTAL:
        return 'gx-menu-horizontal gx-submenu-popup-curve gx-inside-submenu-popup-curve';
      case NAV_STYLE_BELOW_HEADER:
        return 'gx-menu-horizontal gx-submenu-popup-curve gx-below-submenu-popup-curve';
      case NAV_STYLE_ABOVE_HEADER:
        return 'gx-menu-horizontal gx-submenu-popup-curve gx-above-submenu-popup-curve';
      default:
        return 'gx-menu-horizontal';
    }
  };

  const selectedKeys = pathname.substr(1);
  const defaultOpenKeys = selectedKeys.split('/')[1];
  return (
    <Menu defaultOpenKeys={[defaultOpenKeys]} selectedKeys={[selectedKeys]} mode='horizontal'>
      <SubMenu className={getNavStyleSubMenuClass(navStyle)} key='main' title={t('sidebar.main')}>
        <SubMenu
          className='gx-menu-horizontal'
          key='dashboard'
          title={
            <span>
              {' '}
              <i className='icon icon-dasbhoard' />
              {t('sidebar.dashboard')}
            </span>
          }>
          <Menu.Item key='main/dashboard/crypto'>
            <Link to='/main/dashboard/crypto'>
              <i className='icon icon-crypto' />
              {t('sidebar.dashboard.crypto')}
            </Link>
          </Menu.Item>
          <Menu.Item key='main/dashboard/crm'>
            <Link to='/main/dashboard/crm'>
              <i className='icon icon-crm' />
              {t('sidebar.dashboard.crm')}
            </Link>
          </Menu.Item>
          <Menu.Item key='main/dashboard/listing'>
            <Link to='/main/dashboard/listing'>
              <i className='icon icon-listing-dbrd' />
              {t('sidebar.dashboard.listing')}
            </Link>
          </Menu.Item>
        </SubMenu>

        <Menu.Item key='main/widgets'>
          <Link to='/main/widgets'>
            <i className='icon icon-widgets' />
            {t('sidebar.widgets')}
          </Link>
        </Menu.Item>

        <Menu.Item key='main/metrics'>
          <Link to='/main/metrics'>
            <i className='icon icon-apps' />
            {t('sidebar.metrics')}
          </Link>
        </Menu.Item>

        <Menu.Item key='main/algolia'>
          <Link to='/main/algolia'>
            <i className='icon icon-shopping-cart ' />
            {t('sidebar.algolia')}
          </Link>
        </Menu.Item>
      </SubMenu>

      <SubMenu className={getNavStyleSubMenuClass(navStyle)} key='in-built-apps' title={t('sidebar.inBuiltApp')}>
        <Menu.Item key='in-built-apps/mail'>
          <Link to='/in-built-apps/mail'>
            <i className='icon icon-email' />
            {t('sidebar.mailApp')}
          </Link>
        </Menu.Item>

        <Menu.Item key='in-built-apps/todo'>
          <Link to='/in-built-apps/todo'>
            <i className='icon icon-check-square-o' />
            {t('sidebar.todoApp')}
          </Link>
        </Menu.Item>

        <Menu.Item key='in-built-apps/contacts'>
          <Link to='/in-built-apps/contacts'>
            <i className='icon icon-contacts' />
            {t('sidebar.contactsApp')}
          </Link>
        </Menu.Item>

        <Menu.Item key='in-built-apps/chat'>
          <Link to='/in-built-apps/chat'>
            <i className='icon icon-chat-bubble -flex-column-reverse' />
            {t('sidebar.chatApp')}
          </Link>
        </Menu.Item>

        <Menu.Item key='social-apps/profile'>
          <Link to='/social-apps/profile'>
            <i className='icon icon-profile2' />
            {t('sidebar.extensions.profile')}
          </Link>
        </Menu.Item>

        <Menu.Item key='social-apps/wall'>
          <Link to='/social-apps/wall'>
            <i className='icon icon-avatar -flex-column-reverse' />
            {t('sidebar.wall')}
          </Link>
        </Menu.Item>

        <Menu.Item key='in-built-apps/notes'>
          <Link to='/in-built-apps/notes'>
            <i className='icon icon-copy' />
            {t('sidebar.notes')}
          </Link>
        </Menu.Item>

        <Menu.Item key='in-built-apps/firebase-crud'>
          <Link to='/in-built-apps/firebase-crud'>
            <i className='icon icon-icon' />
            {t('sidebar.crud')}
          </Link>
        </Menu.Item>
      </SubMenu>

      <SubMenu className={getNavStyleSubMenuClass(navStyle)} key='components' title={t('sidebar.components')}>
        <SubMenu
          className='gx-menu-horizontal'
          key='general'
          title={
            <span>
              <i className='icon icon-all-contacts' />
              {t('sidebar.components.general')}
            </span>
          }>
          <Menu.Item key='components/general/button'>
            <Link to='/components/general/button'>{t('sidebar.general.button')}</Link>
          </Menu.Item>
          <Menu.Item key='components/general/icon'>
            <Link to='/components/general/icon'>{t('sidebar.general.icon')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='navigation'
          title={
            <span>
              <i className='icon icon-navigation' />
              {t('sidebar.components.navigation')}
            </span>
          }>
          <Menu.Item key='components/navigation/affix'>
            <Link to='/components/navigation/affix'>{t('sidebar.navigation.affix')}</Link>
          </Menu.Item>
          <Menu.Item key='components/navigation/breadcrumb'>
            <Link to='/components/navigation/breadcrumb'>{t('sidebar.navigation.breadcrumb')}</Link>
          </Menu.Item>
          <Menu.Item key='components/navigation/dropdown'>
            <Link to='/components/navigation/dropdown'>{t('sidebar.navigation.dropdown')}</Link>
          </Menu.Item>
          <Menu.Item key='components/navigation/menu'>
            <Link to='/components/navigation/menu'>{t('sidebar.navigation.menu')}</Link>
          </Menu.Item>
          <Menu.Item key='components/navigation/pagination'>
            <Link to='/components/navigation/pagination'>{t('sidebar.navigation.pagination')}</Link>
          </Menu.Item>
          <Menu.Item key='components/navigation/steps'>
            <Link to='/components/navigation/steps'>{t('sidebar.navigation.steps')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='dataEntry'
          title={
            <span>
              <i className='icon icon-data-entry' />
              {t('sidebar.components.dataEntry')}
            </span>
          }>
          <Menu.Item key='components/dataEntry/autoComplete'>
            <Link to='/components/dataEntry/autoComplete'>{t('sidebar.dataEntry.autoComplete')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/checkbox'>
            <Link to='/components/dataEntry/checkbox'>{t('sidebar.dataEntry.checkbox')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/cascader'>
            <Link to='/components/dataEntry/cascader'>{t('sidebar.dataEntry.cascader')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/datePicker'>
            <Link to='/components/dataEntry/datePicker'>{t('sidebar.dataEntry.datePicker')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/form'>
            <Link to='/components/dataEntry/form'>{t('sidebar.dataEntry.form')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/inputNumber'>
            <Link to='/components/dataEntry/inputNumber'>{t('sidebar.dataEntry.inputNumber')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/input'>
            <Link to='/components/dataEntry/input'>{t('sidebar.dataEntry.input')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/mention'>
            <Link to='/components/dataEntry/mention'>{t('sidebar.dataEntry.mention')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/rate'>
            <Link to='/components/dataEntry/rate'>{t('sidebar.dataEntry.rate')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/radio'>
            <Link to='/components/dataEntry/radio'>{t('sidebar.dataEntry.radio')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/switch'>
            <Link to='/components/dataEntry/switch'>{t('sidebar.dataEntry.switch')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/slider'>
            <Link to='/components/dataEntry/slider'>{t('sidebar.dataEntry.slider')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/select'>
            <Link to='/components/dataEntry/select'>{t('sidebar.dataEntry.select')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/treeSelect'>
            <Link to='/components/dataEntry/treeSelect'>{t('sidebar.dataEntry.treeSelect')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/transfer'>
            <Link to='/components/dataEntry/transfer'>{t('sidebar.dataEntry.transfer')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/timePicker'>
            <Link to='/components/dataEntry/timePicker'>{t('sidebar.dataEntry.timePicker')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataEntry/upload'>
            <Link to='/components/dataEntry/upload'>{t('sidebar.dataEntry.upload')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='dataDisplay'
          title={
            <span>
              <i className='icon icon-data-display' />

              {t('sidebar.components.dataDisplay')}
            </span>
          }>
          <Menu.Item key='components/dataDisplay/avatar'>
            <Link to='/components/dataDisplay/avatar'>{t('sidebar.dataDisplay.avatar')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/badge'>
            <Link to='/components/dataDisplay/badge'>{t('sidebar.dataDisplay.badge')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/collapse'>
            <Link to='/components/dataDisplay/collapse'>{t('sidebar.dataDisplay.collapse')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/carousel'>
            <Link to='/components/dataDisplay/carousel'>{t('sidebar.dataDisplay.carousel')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/card'>
            <Link to='/components/dataDisplay/card'>{t('sidebar.dataDisplay.card')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/calendar'>
            <Link to='/components/dataDisplay/calendar'>{t('sidebar.dataDisplay.calender')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/list'>
            <Link to='/components/dataDisplay/list'>{t('sidebar.dataDisplay.list')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/popover'>
            <Link to='/components/dataDisplay/popover'>{t('sidebar.dataDisplay.popover')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/tree'>
            <Link to='/components/dataDisplay/tree'>{t('sidebar.dataDisplay.tree')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/tooltip'>
            <Link to='/components/dataDisplay/tooltip'>{t('sidebar.dataDisplay.toolTips')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/timeline'>
            <Link to='/components/dataDisplay/timeline'>{t('sidebar.dataDisplay.timeLine')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/tag'>
            <Link to='/components/dataDisplay/tag'>{t('sidebar.dataDisplay.tag')}</Link>
          </Menu.Item>
          <Menu.Item key='components/dataDisplay/tabs'>
            <Link to='/components/dataDisplay/tabs'>{t('sidebar.dataDisplay.tabs')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='feedBack'
          title={
            <span>
              <i className='icon icon-feedback' />
              {t('sidebar.components.feedBack')}
            </span>
          }>
          <Menu.Item key='components/feedBack/alert'>
            <Link to='/components/feedBack/alert'>{t('sidebar.feedBack.alert')}</Link>
          </Menu.Item>
          <Menu.Item key='components/feedBack/modal'>
            <Link to='/components/feedBack/modal'>{t('sidebar.feedBack.modal')}</Link>
          </Menu.Item>
          <Menu.Item key='components/feedBack/message'>
            <Link to='/components/feedBack/message'>{t('sidebar.feedBack.message')}</Link>
          </Menu.Item>
          <Menu.Item key='components/feedBack/notification'>
            <Link to='/components/feedBack/notification'>{t('sidebar.feedBack.notification')}</Link>
          </Menu.Item>
          <Menu.Item key='components/feedBack/progress'>
            <Link to='/components/feedBack/progress'>{t('sidebar.feedBack.progress')}</Link>
          </Menu.Item>
          <Menu.Item key='components/feedBack/popconfirm'>
            <Link to='/components/feedBack/popconfirm'>{t('sidebar.feedBack.popConfirm')}</Link>
          </Menu.Item>
          <Menu.Item key='components/feedBack/spin'>
            <Link to='/components/feedBack/spin'>{t('sidebar.feedBack.spin')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='others'
          title={
            <span>
              <i className='icon icon-inbox' />
              {t('sidebar.components.other')}
            </span>
          }>
          <Menu.Item key='components/others/anchor'>
            <Link to='/components/others/anchor'>{t('sidebar.other.anchor')}</Link>
          </Menu.Item>
          <Menu.Item key='components/others/backtop'>
            <Link to='/components/others/backtop'>{t('sidebar.other.backTop')}</Link>
          </Menu.Item>
          <Menu.Item key='components/others/divider'>
            <Link to='/components/others/divider'>{t('sidebar.other.divider')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='table'
          title={
            <span>
              <i className='icon icon-table' />

              {t('sidebar.dataDisplay.table')}
            </span>
          }>
          <Menu.Item key='components/table/basic'>
            <Link to='/components/table/basic'>{t('sidebar.view.basicTable')}</Link>
          </Menu.Item>
          <Menu.Item key='components/table/data'>
            <Link to='/components/table/data'>{t('sidebar.view.dataTable')}</Link>
          </Menu.Item>
        </SubMenu>
      </SubMenu>

      <SubMenu className={getNavStyleSubMenuClass(navStyle)} key='extraComponents' title={t('sidebar.extraComponents')}>
        <SubMenu
          className='gx-menu-horizontal'
          key='editor'
          title={
            <span>
              <i className='icon icon-editor' />
              {t('sidebar.editors')}
            </span>
          }>
          <Menu.Item key='extra-components/editor/ck'>
            <Link to='/extra-components/editor/ck'>{t('sidebar.editors.CKEditor')}</Link>
          </Menu.Item>
          <Menu.Item key='extra-components/editor/wysiswyg'>
            <Link to='/extra-components/editor/wysiswyg'>{t('sidebar.editors.WYSISWYGEditor')}</Link>
          </Menu.Item>
        </SubMenu>

        <Menu.Item key='extra-components/color-picker'>
          <Link to='/extra-components/color-picker'>
            <i className='icon icon-picker' />

            {t('sidebar.pickers.colorPickers')}
          </Link>
        </Menu.Item>

        <Menu.Item key='extra-components/dnd'>
          <Link to='/extra-components/dnd'>
            <i className='icon icon-drag-and-drop' />

            {t('sidebar.extensions.dragNDrop')}
          </Link>
        </Menu.Item>

        <Menu.Item key='extra-components/sweet-alert'>
          <Link to='/extra-components/sweet-alert'>
            <i className='icon icon-sweet-alert' />
            {t('sidebar.extensions.sweetAlert')}
          </Link>
        </Menu.Item>

        <Menu.Item key='extra-components/notification'>
          <Link to='/extra-components/notification'>
            <i className='icon icon-notification' />
            {t('sidebar.extensions.notification')}
          </Link>
        </Menu.Item>

        <SubMenu
          className='gx-menu-horizontal'
          key='time-line'
          title={
            <span>
              <i className='icon icon-timeline' />
              {t('sidebar.timeLine')}
            </span>
          }>
          <Menu.Item key='extra-components/time-line/default'>
            <Link to='/extra-components/time-line/default'>{t('sidebar.timeLine.default')}</Link>
          </Menu.Item>
          <Menu.Item key='extra-components/time-line/default-with-icon'>
            <Link to='/extra-components/time-line/default-with-icon'>{t('sidebar.timeLine.defaultwithIcons')}</Link>
          </Menu.Item>
          <Menu.Item key='extra-components/time-line/left-align'>
            <Link to='/extra-components/time-line/left-align'>{t('sidebar.timeLine.leftAligned')}</Link>
          </Menu.Item>
        </SubMenu>

        <Menu.Item key='extra-components/shuffle'>
          <Link to='/extra-components/shuffle'>
            <i className='icon icon-shuffle' />
            {t('sidebar.extensions.shuffle')}
          </Link>
        </Menu.Item>
      </SubMenu>

      <SubMenu className={getNavStyleSubMenuClass(navStyle)} key='extensions' title={t('sidebar.extensions.default')}>
        <MenuItemGroup key='map' title={t('sidebar.map')}>
          <SubMenu
            className='gx-menu-horizontal'
            key='google'
            title={
              <span>
                <i className='icon icon-map-google' />
                {t('sidebar.google.map')}
              </span>
            }>
            <Menu.Item key='extensions/map/google/simple'>
              <Link to='/extensions/map/google/simple'>{t('sidebar.map.simple')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/styled'>
              <Link to='/extensions/map/google/styled'>{t('sidebar.map.styled')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/geo-location'>
              <Link to='/extensions/map/google/geo-location'>{t('sidebar.map.geoLocation')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/directions'>
              <Link to='/extensions/map/google/directions'>{t('sidebar.map.mapDirection')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/overlay'>
              <Link to='/extensions/map/google/overlay'>{t('sidebar.map.overlay')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/kml'>
              <Link to='/extensions/map/google/kml'>{t('sidebar.map.kmLayer')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/popup-info'>
              <Link to='/extensions/map/google/popup-info'>{t('sidebar.map.popupInfo')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/traffic'>
              <Link to='/extensions/map/google/traffic'>{t('sidebar.map.trafficLayer')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/street-view'>
              <Link to='/extensions/map/google/street-view'>{t('sidebar.map.streetView')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/event'>
              <Link to='/extensions/map/google/event'>{t('sidebar.map.eventListener')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/drawing'>
              <Link to='/extensions/map/google/drawing'>{t('sidebar.map.mapDrawing')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/google/clustering'>
              <Link to='/extensions/map/google/clustering'>{t('sidebar.map.mapClustering')}</Link>
            </Menu.Item>
          </SubMenu>

          <SubMenu
            className='gx-menu-horizontal'
            key='ammap'
            title={
              <span>
                <i className='icon icon-amchart' />
                {t('sidebar.ammap')}
              </span>
            }>
            <Menu.Item key='extensions/map/ammap/animations-lines'>
              <Link to='/extensions/map/ammap/animations-lines'>{t('sidebar.map.animations.lines')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/curved-lines'>
              <Link to='/extensions/map/ammap/curved-lines'>{t('sidebar.map.curved.lines')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/zooming-countries'>
              <Link to='/extensions/map/ammap/zooming-countries'>{t('sidebar.map.zooming.countries')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/patterns'>
              <Link to='/extensions/map/ammap/patterns'>{t('sidebar.map.patterns')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/capitals-map'>
              <Link to='/extensions/map/ammap/capitals-map'>{t('sidebar.map.capitals.map')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/map-markers'>
              <Link to='/extensions/map/ammap/map-markers'>{t('sidebar.map.markers')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/flight-routes'>
              <Link to='/extensions/map/ammap/flight-routes'>{t('sidebar.map.flight.routes')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/choropleth'>
              <Link to='/extensions/map/ammap/choropleth'>{t('sidebar.map.choropleth')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/grouped-countries'>
              <Link to='/extensions/map/ammap/grouped-countries'>{t('sidebar.map.grouped.countries')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/bubbles'>
              <Link to='/extensions/map/ammap/bubbles'>{t('sidebar.map.bubbles')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/drill-down'>
              <Link to='/extensions/map/ammap/drill-down'>{t('sidebar.map.drill.down')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/multiple-areas'>
              <Link to='/extensions/map/ammap/multiple-areas'>{t('sidebar.map.multiple.areas')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/map/ammap/weather'>
              <Link to='/extensions/map/ammap/weather'>{t('sidebar.map.weather')}</Link>
            </Menu.Item>
          </SubMenu>
        </MenuItemGroup>

        <MenuItemGroup key='chart' title={<span>{t('sidebar.chart')}</span>}>
          <SubMenu
            className='gx-menu-horizontal'
            key='rechart'
            title={
              <span>
                <i className='icon icon-chart-area-new' />
                {t('sidebar.components.rechart')}
              </span>
            }>
            <Menu.Item key='extensions/chart/recharts/area'>
              <Link to='/extensions/chart/recharts/area'>{t('sidebar.chart.area')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/bar'>
              <Link to='/extensions/chart/recharts/bar'>{t('sidebar.chart.bar')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/composed'>
              <Link to='/extensions/chart/recharts/composed'>{t('sidebar.chart.composed')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/line'>
              <Link to='/extensions/chart/recharts/line'>{t('sidebar.chart.line')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/pie'>
              <Link to='/extensions/chart/recharts/pie'>{t('sidebar.chart.pie')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/radar'>
              <Link to='/extensions/chart/recharts/radar'>{t('sidebar.chart.radar')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/radial'>
              <Link to='/extensions/chart/recharts/radial'>{t('sidebar.chart.radial')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/scatter'>
              <Link to='/extensions/chart/recharts/scatter'>{t('sidebar.chart.scatter')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/recharts/treemap'>
              <Link to='/extensions/chart/recharts/treemap'>{t('sidebar.chart.tree')}</Link>
            </Menu.Item>
          </SubMenu>

          <SubMenu
            className='gx-menu-horizontal'
            key='amchart'
            title={
              <span>
                <i className='icon icon-amchart' />
                {t('sidebar.components.amchart')}
              </span>
            }>
            <Menu.Item key='extensions/chart/amchart/area'>
              <Link to='/extensions/chart/amchart/area'>{t('sidebar.chart.area')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/amchart/bar'>
              <Link to='/extensions/chart/amchart/bar'>{t('sidebar.chart.bar')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/amchart/line'>
              <Link to='/extensions/chart/amchart/line'>{t('sidebar.chart.line')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/amchart/pie'>
              <Link to='/extensions/chart/amchart/pie'>{t('sidebar.chart.pie')}</Link>
            </Menu.Item>
            <Menu.Item key='extensions/chart/amchart/composed'>
              <Link to='/extensions/chart/amchart/composed'>{t('sidebar.chart.composed')}</Link>
            </Menu.Item>
          </SubMenu>
        </MenuItemGroup>

        <SubMenu
          className='gx-menu-horizontal'
          key='calendar'
          title={
            <span>
              <i className='icon icon-calendar' />
              {t('sidebar.calendar')}
            </span>
          }>
          <Menu.Item key='extensions/calendar/basic'>
            <Link to='/extensions/calendar/basic'>{t('sidebar.calendar.basic')}</Link>
          </Menu.Item>
          <Menu.Item key='extensions/calendar/cultures'>
            <Link to='/extensions/calendar/cultures'>{t('sidebar.calendar.cultures')}</Link>
          </Menu.Item>
          <Menu.Item key='extensions/calendar/popup'>
            <Link to='/extensions/calendar/popup'>{t('sidebar.calendar.popup')}</Link>
          </Menu.Item>
          <Menu.Item key='extensions/calendar/rendering'>
            <Link to='/extensions/calendar/rendering'>{t('sidebar.calendar.rendering')}</Link>
          </Menu.Item>
          <Menu.Item key='extensions/calendar/selectable'>
            <Link to='/extensions/calendar/selectable'>{t('sidebar.calendar.selectable')}</Link>
          </Menu.Item>
          <Menu.Item key='extensions/calendar/timeslots'>
            <Link to='/extensions/calendar/timeslots'>{t('sidebar.calendar.timeslots')}</Link>
          </Menu.Item>
        </SubMenu>
      </SubMenu>

      <SubMenu className={getNavStyleSubMenuClass(navStyle)} key='custom-views' title={t('sidebar.customViews')}>
        <SubMenu
          className='gx-menu-horizontal'
          key='user-auth'
          title={
            <span>
              <i className='icon icon-auth-screen' />
              {t('app.userAuth.default')}
            </span>
          }>
          <Menu.Item key='custom-views/user-auth/sign-in'>
            <Link to='/custom-views/user-auth/sign-in'>{t('app.userAuth.signIn')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/user-auth/forgot-password'>
            <Link to='/custom-views/user-auth/forgot-password'>{t('app.userAuth.forgotPassword')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/user-auth/sign-up'>
            <Link to='/custom-views/user-auth/sign-up'>{t('app.userAuth.signUp')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/user-auth/lock-screen'>
            <Link to='/custom-views/user-auth/lock-screen'>{t('app.userAuth.lockScreen')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/user-auth/reset-password'>
            <Link to='/custom-views/user-auth/reset-password'>{t('app.userAuth.resetPassword')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='list-type'
          title={
            <span>
              <i className='icon icon-all-contacts' />
              {t('sidebar.listType.default')}
            </span>
          }>
          <Menu.Item key='custom-views/list-type/simple-list'>
            <Link to='/custom-views/list-type/simple-list'>{t('sidebar.listType.plainListView')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/list-type/strip-list'>
            <Link to='/custom-views/list-type/strip-list'>{t('sidebar.listType.withDivider')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/list-type/card-list'>
            <Link to='/custom-views/list-type/card-list'>{t('sidebar.listType.cardListView')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='eCommerce'
          title={
            <span>
              <i className='icon icon-shopping-cart' />
              {t('sidebar.eCommerce.default')}
            </span>
          }>
          <Menu.Item key='custom-views/eCommerce/product-grid'>
            <Link to='/custom-views/eCommerce/product-grid'>{t('sidebar.eCommerce.productGrid')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/eCommerce/product-list'>
            <Link to='/custom-views/eCommerce/product-list'>{t('sidebar.eCommerce.productList')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='errorPages'
          title={
            <span>
              <i className='icon icon-error' />
              {t('sidebar.extraPages')}
            </span>
          }>
          <Menu.Item key='custom-views/error-pages/error-404'>
            <Link to='/custom-views/error-pages/error-404'>{t('sidebar.extraPages.404')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/error-pages/error-500'>
            <Link to='/custom-views/error-pages/error-500'>{t('sidebar.extraPages.500')}</Link>
          </Menu.Item>
        </SubMenu>

        <SubMenu
          className='gx-menu-horizontal'
          key='extra-elements'
          title={
            <span>
              <i className='icon icon-ellipse-h' />
              {t('sidebar.listType.extras')}
            </span>
          }>
          <Menu.Item key='custom-views/extras/pricing-table'>
            <Link to='/custom-views/extras/pricing-table'>{t('sidebar.extraElements.pricingTable')}</Link>
          </Menu.Item>

          <Menu.Item key='custom-views/extras/callouts'>
            <Link to='/custom-views/extras/callouts'>{t('sidebar.extraElements.callouts')}</Link>
          </Menu.Item>
          <Menu.Item key='custom-views/extras/testimonials'>
            <Link to='/custom-views/extras/testimonials'>{t('sidebar.extraElements.testimonials')}</Link>
          </Menu.Item>
        </SubMenu>
      </SubMenu>
    </Menu>
  );
};

export default HorizontalNav;
