import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import NotesScreen from '../screens/NotesScreen';
import LoginScreen from '../screens/LoginScreen';
import CreateNoteScreen from '../screens/CreateNoteScreen';
import NoteDetailScreen from '../screens/NoteDetailScreen';
import TagsScreen from '../screens/TagsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator({ user }) {
    return (
        <NavigationContainer>
            <Stack.Navigator>
                {user ? (
                    <>
                        <Stack.Screen name="Home" component={HomeScreen} />
                        <Stack.Screen name="Notes" component={NotesScreen} />

                        <Stack.Screen
                            name="CreateNote"
                            component={CreateNoteScreen}
                            options={{ title: 'New note' }}
                        />

                        <Stack.Screen
                            name="NoteDetail"
                            component={NoteDetailScreen}
                            options={{ title: 'Note' }}
                        />

                        <Stack.Screen
                            name="Tags"
                            component={TagsScreen}
                            options={{ title: 'Manage tags' }}
                        />

                    </>
                ) : (
                    <Stack.Screen name="Login" component={LoginScreen} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}