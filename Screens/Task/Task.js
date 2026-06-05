
// import React, { useState } from 'react'
// import { View, Text, TouchableOpacity, Image } from 'react-native'
// import { styles } from './Style/TaskStyle'
// import { notificationImg, UserProfile, AddImg } from '../../theme/Images'
// import { Agenda, calendarTheme } from 'react-native-calendars'

// export default function Task() {
//   const [items, setItems] = useState({
//     '2024-05-14': [{ name: 'Meeting with client', time: '10:00 AM To 11:00 AM', task: 'Discuss project updates' }],
//     '2024-04-30': [{ name: 'Team brainstorming session', time: '9:00 AM', task: 'Plan upcoming tasks' }, { name: 'Project presentation', time: '2:00 PM', task: 'Present project progress' }, { name: 'Project presentation', time: '5:00 PM', task: 'Review feedback' }],
//     '2024-05-15': [{ name: 'Team brainstorming session', time: '9:00 AM', task: 'Discuss project strategies' }, { name: 'Project presentation', time: '2:00 PM', task: 'Finalize project plan' }],
//     '2024-05-13': [{ name: 'Team brainstorming session', time: '9:00 AM', task: 'Brainstorm new ideas' }, { name: 'Project presentation', time: '2:00 PM', task: 'Review project milestones' }],
//   });

//   const customTheme = {
//     ...calendarTheme,
//     agendaTodayColor: '#20bf55',
//     agendaKnobColor: '#20bf55',
//     selectedDayBackgroundColor: '#20bf55',
//     dotColor: '#20bf55',
//   };
//   const renderEmptyData = () => {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//         <Text>No Task for this day</Text>
//       </View>
//     );
//   };
//   return (
//     <View style={{ flex: 1 }}>
//       <View style={styles.taskView}>
//         <View style={styles.profileView}>
//           <View>
//             <Image source={UserProfile} style={styles.userProfile} />
//           </View>
//           <View style={styles.details}>
//             <Text style={styles.mesText}>Task List</Text>
//             <Text style={styles.taskText}>Upcomming Task</Text>
//           </View>
//         </View>
//         <TouchableOpacity>
//           <Image source={notificationImg} style={styles.notiImg} />
//         </TouchableOpacity>
//       </View>

//       <View style={styles.calenderView}>
//         <View style={styles.mainCalenderView}>
//           <Agenda
//             items={items}
//             theme={customTheme}
//             showOnlySelectedDayItems={true}
//             renderEmptyData={renderEmptyData}
//             renderItem={(item) => (
//               <View style={{ marginVertical: 10, marginTop: 20, backgroundColor: 'white', marginHorizontal: 10, padding: 10 }}>
//                 <Text>{item.name}</Text>
//                 <Text>{item.time}</Text>
//                 <Text>{item.task}</Text>
//               </View>
//             )}
//           />
//         </View>
//       </View>
//       <TouchableOpacity style={styles.stickyCircle}>
//             <Image source={AddImg} style={styles.addImg}/>
//       </TouchableOpacity>
//     </View>
//   )
// }


import React, { useState, useMemo } from 'react'
import { View, Text, TouchableOpacity, Image } from 'react-native'
import { styles } from './Style/TaskStyle'
import { notificationImg, UserProfile, AddImg } from '../../theme/Images'
import { Agenda, calendarTheme } from 'react-native-calendars'

export default function Task() {
  const [items, setItems] = useState({
    '2024-05-14': [{ name: 'Meeting with client', time: '10:00 AM To 11:00 AM', task: 'Discuss project updates' }],
    '2024-04-30': [{ name: 'Team brainstorming session', time: '9:00 AM', task: 'Plan upcoming tasks' }, { name: 'Project presentation', time: '2:00 PM', task: 'Present project progress' }, { name: 'Project presentation', time: '5:00 PM', task: 'Review feedback' }],
    '2024-05-15': [{ name: 'Team brainstorming session', time: '9:00 AM', task: 'Discuss project strategies' }, { name: 'Project presentation', time: '2:00 PM', task: 'Finalize project plan' }],
    '2024-05-13': [{ name: 'Team brainstorming session', time: '9:00 AM', task: 'Brainstorm new ideas' }, { name: 'Project presentation', time: '2:00 PM', task: 'Review project milestones' }],
  });

  // Fix 1: Memoize the theme object so it doesn't trigger an infinite re-render loop
  const customTheme = useMemo(() => ({
    ...calendarTheme,
    agendaTodayColor: '#20bf55',
    agendaKnobColor: '#20bf55',
    selectedDayBackgroundColor: '#20bf55',
    dotColor: '#20bf55',
  }), []);

  // Fix 2: Keep functions stable or separate to prevent re-instantiation crashes
  const renderEmptyData = () => {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>No Task for this day</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.taskView}>
        <View style={styles.profileView}>
          <View>
            <Image source={UserProfile} style={styles.userProfile} />
          </View>
          <View style={styles.details}>
            <Text style={styles.mesText}>Task List</Text>
            <Text style={styles.taskText}>Upcoming Task</Text>
          </View>
        </View>
        <TouchableOpacity>
          <Image source={notificationImg} style={styles.notiImg} />
        </TouchableOpacity>
      </View>

      <View style={styles.calenderView}>
        <View style={styles.mainCalenderView}>
          <Agenda
            items={items}
            theme={customTheme}
            showOnlySelectedDayItems={true}
            renderEmptyData={renderEmptyData}
            // Fix 3: Add a unique key or unique identifier string combining time and name to keep Android layout manager happy
            renderItem={(item, firstItemInDay) => (
              <View 
                key={`${item.name}-${item.time}`} 
                style={{ marginVertical: 10, marginTop: 20, backgroundColor: 'white', marginHorizontal: 10, padding: 10 }}
              >
                <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                <Text style={{ color: '#666' }}>{item.time}</Text>
                <Text>{item.task}</Text>
              </View>
            )}
          />
        </View>
      </View>
      <TouchableOpacity style={styles.stickyCircle}>
        <Image source={AddImg} style={styles.addImg}/>
      </TouchableOpacity>
    </View>
  )
}