// import { View, Text, Image, TouchableOpacity, TextInput, ScrollView } from 'react-native'
// import React, {useState} from 'react'
// import { styles } from './Style/AddTaskStyle'
// import { backArrowImg, calenderImg } from '../../theme/Images'
// import DateTimePicker from '@react-native-community/datetimepicker';
// export default function AddTask({ navigation }) {
//   const goback = () => {
//     navigation.navigate('Task')
//   }
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   const [inputFocus, setInputFocus] = useState('');

//   const showDatepicker = (input) => {
//     setInputFocus(input);
//     setShowDatePicker(true);
//   };

//   const onChange = (event, selectedDate) => {
//     setShowDatePicker(Platform.OS === 'ios'); // Close the date picker on iOS after selecting a date
//     if (selectedDate) {
//       if (inputFocus === 'start') {
//         setStartDate(selectedDate);
//       } else if (inputFocus === 'end') {
//         setEndDate(selectedDate);
//       }
//     }
//   };
//   return (
//     <ScrollView style={styles.addTaskContainer}>
//       <View style={styles.continer}>
//         <TouchableOpacity onPress={goback}>
//           <Image source={backArrowImg} style={styles.backArrow} />
//         </TouchableOpacity>
//         <Text style={styles.textAdd}>Add Task</Text>
//       </View>
//       <View style={styles.inputContainer}>
//         <View style={styles.inputView}>
//           <Text style={styles.label}>Task Name</Text>
//           <TextInput placeholder='Task Name' style={styles.Input} />
//         </View>
//         <View style={styles.inputView}>
//         <Text style={styles.label}>Date of Start</Text>
//             <View style={styles.dateView}>
//             <TextInput
//             placeholder="Date of start"
//             style={styles.InputDate}
//             onFocus={() => showDatepicker('start')}
//             value={startDate.toDateString()} // Display selected start date in TextInput
//           />
//           <TouchableOpacity onPress={() => showDatepicker('start')}>
//             <Image source={calenderImg} style={styles.calenderImgs} />
//           </TouchableOpacity>
//             </View>  
//         </View>
//         <View style={styles.inputView}>
//         <Text style={styles.label}>Date of End</Text>
//             <View style={styles.dateView}>
//             <TextInput
//             placeholder="Date of End"
//             style={styles.InputDate}
//             onFocus={() => showDatepicker('end')}
//             value={endDate.toDateString()} // Display selected end date in TextInput
//           />
//           <TouchableOpacity onPress={() => showDatepicker('end')}>
//             <Image source={calenderImg} style={styles.calenderImgs} />
//           </TouchableOpacity>
//             </View>  
//             {showDatePicker && (
//         <DateTimePicker
//           testID="dateTimePicker"
//           value={inputFocus === 'start' ? startDate : endDate}
//           mode="date"
//           is24Hour={true}
//           display="default"
//           onChange={onChange}
//         />
//       )}
//         </View>
//         <View style={styles.inputView}>
//           <Text style={styles.label}>Overview</Text>
//           <TextInput placeholder='Overview' style={styles.Input} />
//         </View>
//         <View style={styles.inputView}>
//           <Text style={styles.label}>Assign to</Text>
//           <TextInput placeholder='Assign to' style={styles.Input} />
//         </View>
//         <View style={styles.inputView}>
//           <Text style={styles.label}>Comment</Text>
//           <TextInput placeholder='Comment' style={styles.Input} />
//         </View>
//         <TouchableOpacity style={styles.btn}>
//           <Text style={styles.btnText}>Create a task</Text>
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   )
// }





import { View, Text, Image, TouchableOpacity, TextInput, ScrollView } from 'react-native'
import React, { useState } from 'react'
import { styles } from './Style/AddTaskStyle'
import { backArrowImg, calenderImg } from '../../theme/Images'
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AddTask({ navigation }) {
  const goback = () => {
    navigation.navigate('Task')
  }

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [inputFocus, setInputFocus] = useState('');
  
  // New States for the client's custom repetition requirements
  const [repeatType, setRepeatType] = useState('None');
  const [showRepeatMenu, setShowRepeatMenu] = useState(false);

  // Client's requested list of recurrence patterns
  const repeatOptions = [
    { label: 'Do not repeat', value: 'None' },
    { label: 'Everyday', value: 'Everyday' },
    { label: 'Weekly (on a set day eg. Monday)', value: 'Weekly_SetDay' },
    { label: 'Weekly (into a weekly list)', value: 'Weekly_List' },
    { label: 'Monthly (on a set day eg 1st of the month)', value: 'Monthly_SetDay' },
    { label: 'Monthly (into a monthly list)', value: 'Monthly_List' },
    { label: 'Yearly (on a set day)', value: 'Yearly_SetDay' },
    { label: 'Yearly (on a set month eg. Every January)', value: 'Yearly_SetMonth' },
    { label: 'Yearly (in a yearly list)', value: 'Yearly_List' },
  ];

  const showDatepicker = (input) => {
    setInputFocus(input);
    setShowDatePicker(true);
  };

  const onChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios'); 
    if (selectedDate) {
      if (inputFocus === 'start') {
        setStartDate(selectedDate);
      } else if (inputFocus === 'end') {
        setEndDate(selectedDate);
      }
    }
  };

  const handleSelectRepeat = (value) => {
    setRepeatType(value);
    setShowRepeatMenu(false);
  };

  return (
    <ScrollView style={styles.addTaskContainer}>
      <View style={styles.continer}>
        <TouchableOpacity onPress={goback}>
          <Image source={backArrowImg} style={styles.backArrow} />
        </TouchableOpacity>
        <Text style={styles.textAdd}>Add Task</Text>
      </View>
      
      <View style={styles.inputContainer}>
        {/* Task Name */}
        <View style={styles.inputView}>
          <Text style={styles.label}>Task Name</Text>
          <TextInput placeholder='Task Name' style={styles.Input} />
        </View>

        {/* Date of Start */}
        <View style={styles.inputView}>
          <Text style={styles.label}>Date of Start</Text>
          <View style={styles.dateView}>
            <TextInput
              placeholder="Date of start"
              style={styles.InputDate}
              editable={false}
              value={startDate.toDateString()} 
            />
            <TouchableOpacity onPress={() => showDatepicker('start')}>
              <Image source={calenderImg} style={styles.calenderImgs} />
            </TouchableOpacity>
          </View>  
        </View>

        {/* Date of End */}
        <View style={styles.inputView}>
          <Text style={styles.label}>Date of End</Text>
          <View style={styles.dateView}>
            <TextInput
              placeholder="Date of End"
              style={styles.InputDate}
              editable={false}
              value={endDate.toDateString()} 
            />
            <TouchableOpacity onPress={() => showDatepicker('end')}>
              <Image source={calenderImg} style={styles.calenderImgs} />
            </TouchableOpacity>
          </View>  
          {showDatePicker && (
            <DateTimePicker
              testID="dateTimePicker"
              value={inputFocus === 'start' ? startDate : endDate}
              mode="date"
              is24Hour={true}
              display="default"
              onChange={onChange}
            />
          )}
        </View>

        {/* CUSTOM REPEAT OPTIONS (Requested Feature) */}
        <View style={styles.inputView}>
          <Text style={styles.label}>Repeat Task</Text>
          <TouchableOpacity 
            style={styles.Input} 
            onPress={() => setShowRepeatMenu(!showRepeatMenu)}
          >
            <Text style={{ color: repeatType === 'None' ? '#999' : '#000', paddingTop: 10 }}>
              {repeatOptions.find(opt => opt.value === repeatType)?.label}
            </Text>
          </TouchableOpacity>

          {showRepeatMenu && (
            <View style={{
              backgroundColor: '#F3E5F5', // Soft purple background matching the theme
              borderRadius: 8,
              marginTop: 5,
              padding: 5,
              borderWidth: 1,
              borderColor: '#7151A9' // Mid-purple brand color
            }}>
              {repeatOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 15,
                    backgroundColor: repeatType === option.value ? '#C7ADFF' : 'transparent',
                    borderRadius: 5
                  }}
                  onPress={() => handleSelectRepeat(option.value)}
                >
                  <Text style={{ 
                    color: repeatType === option.value ? '#3F3649' : '#46325D',
                    fontWeight: repeatType === option.value ? 'bold' : 'normal'
                  }}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Overview */}
        <View style={styles.inputView}>
          <Text style={styles.label}>Overview</Text>
          <TextInput placeholder='Overview' style={styles.Input} />
        </View>

        {/* Assign to */}
        <View style={styles.inputView}>
          <Text style={styles.label}>Assign to</Text>
          <TextInput placeholder='Assign to' style={styles.Input} />
        </View>

        {/* Comment */}
        <View style={styles.inputView}>
          <Text style={styles.label}>Comment</Text>
          <TextInput placeholder='Comment' style={styles.Input} />
        </View>

        {/* Submit Button */}
        <TouchableOpacity style={styles.btn}>
          <Text style={styles.btnText}>Create a task</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}