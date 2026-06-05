import { View, Text, TouchableOpacity, Image, StatusBar } from 'react-native'
import React from 'react'
import { WelcomeImg } from '../../theme/Images'
import { styles } from './Style/InitialScreenStyle'

export default function InitialScreen({navigation}) {
  const gotToLogin = () => {
    navigation.navigate("Login")
  } 
  return (
    <>
    <StatusBar backgroundColor="#916DD5"/>
      <View style={styles.container}>
        <View style={[styles.mainContainer,{justifyContent: 'center'}]}>
            <View>
             <Image source={WelcomeImg}  style={styles.img} />
            <View>
                <Text style={styles.text}>A Shift Planner You Can Trust !</Text>
                <Text style={styles.textSub}>This productive tool is designed to help
you better manage your task 
project-wise conveniently!</Text>
            </View>
             
            </View>
            <TouchableOpacity style={styles.btn} onPress={gotToLogin}>
              <Text style={styles.btnText}>Let's Start</Text>
            </TouchableOpacity>
        </View>
    </View>
    </>
  )
}