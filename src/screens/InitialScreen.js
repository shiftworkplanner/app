import { View, Text, TouchableOpacity, Image, StatusBar } from 'react-native'
import React from 'react'
import { WelcomeImg } from '../../src/theme/Images'
import { StyleSheet } from "react-native";
import { Fonts, Colors } from "../theme";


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

 const styles = StyleSheet.create({
    container:{
        flex:1,
        backgroundColor:"white",
        padding:20
    },
    mainContainer:{
        flex:1,
        flexDirection:"column",
        justifyContent:"space-between"
    },
    img:{
        width:'100%',
        height:250,
        resizeMode: 'contain'
    },
    text:{
        fontSize:25,
        color:"black",
        fontFamily:Fonts.BOLD,
        marginTop:30
    },
    textSub:{
        textAlign:'center',
        marginTop:10,
        fontSize:15,
        color:'black',
        fontFamily:Fonts.MEDIUM
    },
    btn:{
        backgroundColor:Colors.primary,
        padding:15,
        borderRadius:10,
        marginTop:50
    },
    btnText:{
        color:"white",
        textAlign:'center',
        fontFamily:Fonts.MEDIUM
    }
})