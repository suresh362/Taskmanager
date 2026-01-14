import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Textarea } from '../components/utils/Input';
import Loader from '../components/utils/Loader';
import useFetch from '../hooks/useFetch';
import MainLayout from '../layouts/MainLayout';
import validateManyFields from '../validations';

const Task = () => {

  const authState = useSelector(state => state.authReducer);
  const navigate = useNavigate();
  const [fetchData, { loading }] = useFetch();
  const { taskId } = useParams();

  const mode = taskId === undefined ? "add" : "update";
  const [task, setTask] = useState(null);
  const [formData, setFormData] = useState({
    description: "",
    dueDate: "",
    email: ""
  });
  const [formErrors, setFormErrors] = useState({});


  useEffect(() => {
    document.title = mode === "add" ? "Add task" : "Update Task";
  }, [mode]);


  useEffect(() => {
    if (mode === "update") {
      const config = { url: `/tasks/${taskId}`, method: "get", headers: { Authorization: authState.token } };
      fetchData(config, { showSuccessToast: false }).then((data) => {
        setTask(data.task);
        const dueDateValue = data.task.dueDate ? new Date(data.task.dueDate).toISOString().slice(0, 16) : "";
        setFormData({ description: data.task.description, dueDate: dueDateValue, email: data.task.email || "" });
      });
    }
  }, [mode, authState, taskId, fetchData]);



  const handleChange = e => {
    setFormData({
      ...formData, [e.target.name]: e.target.value
    });
  }

  const handleReset = e => {
    e.preventDefault();
    const dueDateValue = task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : "";
    setFormData({
      description: task.description,
      dueDate: dueDateValue,
      email: task.email || ""
    });
  }

  const handleSubmit = e => {
    e.preventDefault();
    
    const errors = validateManyFields("task", { description: formData.description });
    setFormErrors({});

    if (errors.length > 0) {
      setFormErrors(errors.reduce((total, ob) => ({ ...total, [ob.field]: ob.err }), {}));
      return;
    }

    if (mode === "add") {
      const config = { url: "/tasks", method: "post", data: formData, headers: { Authorization: authState.token } };
      fetchData(config).then(() => {
        navigate("/");
      });
    }
    else {
      const config = { url: `/tasks/${taskId}`, method: "put", data: formData, headers: { Authorization: authState.token } };
      fetchData(config).then(() => {
        navigate("/");
      });
    }
  }


  const fieldError = (field) => (
    <p className={`mt-1 text-pink-600 text-sm ${formErrors[field] ? "block" : "hidden"}`}>
      <i className='mr-2 fa-solid fa-circle-exclamation'></i>
      {formErrors[field]}
    </p>
  )

  return (
    <>
      <MainLayout>
        <form className='m-auto my-16 max-w-[1000px] bg-white p-8 border-2 shadow-md rounded-md'>
          {loading ? (
            <Loader />
          ) : (
            <>
              <h2 className='text-center mb-4'>{mode === "add" ? "Add New Task" : "Edit Task"}</h2>
              {mode === "update" && task && (
                <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Current Task Details:</h3>
                  <p className="text-sm text-gray-600 mb-1">
                    <i className="fa-solid fa-file-text mr-1"></i>
                    Description: {task.description}
                  </p>
                  {task.dueDate ? (
                    <p className="text-sm text-gray-600">
                      <i className="fa-solid fa-clock mr-1"></i>
                      Due Date: {new Date(task.dueDate).toLocaleString()}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">
                      <i className="fa-solid fa-clock mr-1"></i>
                      No due date set
                    </p>
                  )}
                </div>
              )}
              <div className="mb-4">
                <label htmlFor="description">Description</label>
                <Textarea type="description" name="description" id="description" value={formData.description} placeholder="Write here.." onChange={handleChange} />
                {fieldError("description")}
              </div>

              <div className="mb-4">
                <label htmlFor="dueDate">Due Date & Time (Optional)</label>
                <input 
                  type="datetime-local" 
                  name="dueDate" 
                  id="dueDate" 
                  value={formData.dueDate} 
                  onChange={handleChange}
                  className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2 border"
                />
                {fieldError("dueDate")}
              </div>

              {formData.dueDate && (
                <div className="mb-4">
                  <label htmlFor="email">Email Address (Required for due date tasks)</label>
                  <input 
                    type="email" 
                    name="email" 
                    id="email" 
                    value={formData.email} 
                    onChange={handleChange}
                    placeholder="Enter email to receive task reminder"
                    className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2 border"
                  />
                  {fieldError("email")}
                </div>
              )}

              <button className='bg-primary text-white px-4 py-2 font-medium hover:bg-primary-dark' onClick={handleSubmit}>{mode === "add" ? "Add task" : "Update Task"}</button>
              <button className='ml-4 bg-red-500 text-white px-4 py-2 font-medium' onClick={() => navigate("/")}>Cancel</button>
              {mode === "update" && <button className='ml-4 bg-blue-500 text-white px-4 py-2 font-medium hover:bg-blue-600' onClick={handleReset}>Reset</button>}
            </>
          )}
        </form>
      </MainLayout>
    </>
  )
}

export default Task